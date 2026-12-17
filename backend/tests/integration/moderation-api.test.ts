import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, closeDatabase, syncDatabase } from '@config/database';
import { Company, Object, User } from '@models';
import { companyService } from '@services/companyService';
import { objectService } from '@services/objectService';
import { signAccessToken } from '@utils/jwt';
import { hashPassword } from '@utils/password';

describe('B2B moderation API', () => {
  const app = createApp();
  let owner: User;
  let reviewer: User;
  let ordinaryUser: User;
  let ownerToken: string;
  let reviewerToken: string;
  let ordinaryToken: string;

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
      userName: 'moderation-owner',
      email: 'moderation-owner@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    reviewer = await User.create({
      userName: 'moderation-reviewer',
      email: 'moderation-reviewer@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
      role: 'moderator',
    });
    ordinaryUser = await User.create({
      userName: 'moderation-ordinary',
      email: 'moderation-ordinary@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    ownerToken = signAccessToken({ userId: owner.id, username: owner.userName });
    reviewerToken = signAccessToken({ userId: reviewer.id, username: reviewer.userName });
    ordinaryToken = signAccessToken({ userId: ordinaryUser.id, username: ordinaryUser.userName });
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('protects review queues and decisions and requires rejection reasons', async () => {
    const verificationCompany = await Company.create({
      userId: owner.id,
      name: 'Pendiente de verificación',
      slug: 'pendiente-verificacion',
    });
    await companyService.requestVerification(owner.id, verificationCompany.id);

    const verifiedCompany = await Company.create({
      userId: owner.id,
      name: 'Empresa aprobada',
      slug: 'empresa-aprobada',
      verified: true,
      verificationStatus: 'approved',
    });
    const excess = await objectService.create({
      type: 'business_excess',
      title: 'Excedente por revisar',
      description: 'Material reutilizable',
      userId: owner.id,
      companyId: verifiedCompany.id,
      category: 'materials',
      location: { description: 'A Coruña' },
      files: [],
    });

    await request(app)
      .get('/api/v1/companies/moderation/verifications')
      .set('Authorization', `Bearer ${ordinaryToken}`)
      .expect(403);
    await request(app)
      .get('/api/v1/objects/moderation/business-excess')
      .set('Authorization', `Bearer ${ordinaryToken}`)
      .expect(403);

    const companyQueue = await request(app)
      .get('/api/v1/companies/moderation/verifications')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .expect(200);
    expect(companyQueue.body.data.companies.map((company: Company) => company.id)).toContain(
      verificationCompany.id
    );

    const objectQueue = await request(app)
      .get('/api/v1/objects/moderation/business-excess')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .expect(200);
    expect(objectQueue.body.data.objects.map((object: Object) => object.id)).toContain(excess.id);

    await request(app)
      .post(`/api/v1/companies/${verificationCompany.id}/verification-review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ decision: 'rejected' })
      .expect(400);

    await request(app)
      .post(`/api/v1/companies/${verificationCompany.id}/verification-review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ decision: 'rejected', reason: 'Falta documentación legal' })
      .expect(200);

    await request(app)
      .post(`/api/v1/objects/${excess.id}/moderation-review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ decision: 'rejected' })
      .expect(400);

    const rejectedObject = await request(app)
      .post(`/api/v1/objects/${excess.id}/moderation-review`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ decision: 'rejected', reason: 'Indica la fecha de recogida' })
      .expect(200);
    expect(rejectedObject.body.data.object.moderationReviewNote).toBe('Indica la fecha de recogida');

    await request(app).get(`/api/v1/objects/${excess.id}`).expect(404);
    await request(app)
      .get(`/api/v1/objects/${excess.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
  });
});
