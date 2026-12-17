import { Company, Object, User } from '@models';
import { connectDatabase, closeDatabase, syncDatabase } from '@config/database';
import { objectService } from '@services/objectService';
import { companyService } from '@services/companyService';
import { savedListRepository } from '@repositories/savedListRepository';
import { hashPassword } from '@utils/password';

describe('Business excess publishing', () => {
  let owner: User;
  let otherUser: User;
  let company: Company;

  beforeAll(async () => {
    await connectDatabase();
    await syncDatabase(true);
  });

  beforeEach(async () => {
    await Object.destroy({ where: {}, force: true });
    await Company.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });

    const passwordHash = await hashPassword('Test123!@#');
    owner = await User.create({
      userName: 'business-owner',
      email: 'business-owner@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    otherUser = await User.create({
      userName: 'other-owner',
      email: 'other-owner@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    company = await Company.create({
      userId: owner.id,
      name: 'Circular A Coruña',
      slug: 'circular-a-coruna',
      verified: true,
      verificationStatus: 'approved',
    });
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('creates an excess linked to the owner company and returns its public profile', async () => {
    const result = await objectService.create({
      type: 'business_excess',
      title: 'Sillas de oficina',
      description: 'Lote disponible para reutilizar',
      userId: owner.id,
      companyId: company.id,
      category: 'furniture',
      expiryDate: new Date('2027-01-31T00:00:00.000Z'),
      location: { description: 'Zona centro' },
      files: [],
    });

    expect(result.companyId).toBe(company.id);
    expect(result.category).toBe('furniture');
    expect(result.company?.name).toBe(company.name);
    expect(result.location?.latitude).toBeNull();
    expect(result.location?.longitude).toBeNull();
  });

  it('rejects publishing through a company owned by another user', async () => {
    await expect(
      objectService.create({
        type: 'business_excess',
        title: 'Sillas de oficina',
        description: 'Lote disponible para reutilizar',
        userId: otherUser.id,
        companyId: company.id,
        category: 'furniture',
        location: { description: 'Zona centro' },
        files: [],
      })
    ).rejects.toThrow('Só podes publicar excedentes dunha empresa que xestionas');
  });

  it('keeps pending and rejected excesses private while preserving owner feedback', async () => {
    const excess = await objectService.create({
      type: 'business_excess',
      title: 'Lote pendiente',
      description: 'Pendiente de revisión',
      userId: owner.id,
      companyId: company.id,
      category: 'furniture',
      location: { description: 'Zona centro' },
      files: [],
    });

    expect(excess.moderationStatus).toBe('pending');
    await savedListRepository.addObject(otherUser.id, excess.id);

    const publicFeed = await objectService.getFeed(undefined, 20);
    expect(publicFeed.objects.some(object => object.id === excess.id)).toBe(false);
    await expect(objectService.getById(excess.id, otherUser.id)).rejects.toThrow('Obxeto non atopado');
    expect((await objectService.getById(excess.id, owner.id)).moderationStatus).toBe('pending');

    const moderator = await User.create({
      userName: 'business-moderator',
      email: 'business-moderator@example.com',
      passwordHash: await hashPassword('Test123!@#'),
      karma: 0,
      tokenVersion: 0,
      role: 'moderator',
    });
    await objectService.reviewBusinessExcess(moderator.id, excess.id, 'rejected', 'Falta indicar a data');

    const rejected = await objectService.getById(excess.id, owner.id);
    expect(rejected.moderationStatus).toBe('rejected');
    expect(rejected.moderationReviewNote).toBe('Falta indicar a data');
    await expect(objectService.getById(excess.id, otherUser.id)).rejects.toThrow('Obxeto non atopado');
    const savedObjects = await savedListRepository.getObjects(otherUser.id, { limit: 20 });
    expect(savedObjects.data.some(object => object.id === excess.id)).toBe(false);
  });

  it('requires company approval and permits resubmission after a rejection', async () => {
    const pendingCompany = await Company.create({
      userId: owner.id,
      name: 'Empresa por verificar',
      slug: 'empresa-por-verificar',
    });
    await companyService.requestVerification(owner.id, pendingCompany.id);

    const moderator = await User.create({
      userName: 'company-moderator',
      email: 'company-moderator@example.com',
      passwordHash: await hashPassword('Test123!@#'),
      karma: 0,
      tokenVersion: 0,
      role: 'moderator',
    });
    const queue = await companyService.listVerificationQueue(undefined, 20);
    expect(queue.data.some(item => item.id === pendingCompany.id)).toBe(true);

    const rejected = await companyService.rejectVerification(moderator.id, pendingCompany.id, 'Envía un documento legal');
    expect(rejected.verificationStatus).toBe('rejected');
    expect(rejected.verificationReviewNote).toBe('Envía un documento legal');
    const publicCompany = await companyService.getBySlug(pendingCompany.slug);
    expect(publicCompany.verificationReviewNote).toBeUndefined();
    expect(publicCompany.verificationReviewedByUserId).toBeUndefined();

    const resubmitted = await companyService.requestVerification(owner.id, pendingCompany.id);
    expect(resubmitted.verificationStatus).toBe('pending');
    expect(resubmitted.verificationReviewNote).toBeNull();
  });
});
