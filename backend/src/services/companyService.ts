import { Company, User } from '@models';
import { AuthorizationError, ConflictError, NotFoundError } from '@errors';

export interface CreateCompanyData {
  name: string;
  slug: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  address?: string;
}

export type UpdateCompanyData = Partial<CreateCompanyData>;

export const companyService = {
  async getBySlug(slug: string) {
    const company = await Company.findOne({ where: { slug } });
    if (!company) throw new NotFoundError('Empresa non atopada');
    return company;
  },

  async create(userId: number, data: CreateCompanyData) {
    const existing = await Company.findOne({ where: { slug: data.slug } });
    if (existing) throw new ConflictError('O slug da empresa xa existe');
    return Company.create({
      userId,
      name: data.name,
      slug: data.slug,
      logoUrl: data.logoUrl ?? null,
      websiteUrl: data.websiteUrl ?? null,
      description: data.description ?? null,
      address: data.address ?? null,
      verified: false,
      verificationStatus: 'unrequested',
      verificationRequestedAt: null,
      verifiedByUserId: null,
      verifiedAt: null,
      proPlan: false,
      proExpiresAt: null,
      rscCertificates: null,
      totalDonatedKg: 0,
      totalCo2eKg: 0,
      totalObjects: 0,
    });
  },

  async update(userId: number, id: number, data: UpdateCompanyData) {
    const company = await Company.findByPk(id);
    if (!company) throw new NotFoundError('Empresa non atopada');
    if (company.userId !== userId) throw new AuthorizationError('Non podes editar esta empresa');
    await company.update(data);
    return company;
  },

  async dashboard(userId: number) {
    const company = await Company.findOne({ where: { userId } });
    if (!company) throw new NotFoundError('Non tes unha empresa asociada');
    return company;
  },

  async verify(userId: number, id: number) {
    const company = await Company.findByPk(id);
    if (!company) throw new NotFoundError('Empresa non atopada');
    const reviewer = await User.findByPk(userId, { attributes: ['role'] });
    if (!reviewer || !['moderator', 'admin'].includes(reviewer.role)) {
      throw new AuthorizationError('Só un moderador pode verificar empresas');
    }
    company.verified = true;
    company.verifiedAt = new Date();
    company.verificationStatus = 'approved';
    company.verifiedByUserId = userId;
    await company.save();
    return company;
  },

  async requestVerification(userId: number, id: number) {
    const company = await Company.findByPk(id);
    if (!company) throw new NotFoundError('Empresa non atopada');
    if (company.userId !== userId) {
      throw new AuthorizationError('Non podes solicitar a verificación desta empresa');
    }
    if (company.verificationStatus === 'approved') {
      throw new ConflictError('A empresa xa está verificada');
    }
    company.verificationStatus = 'pending';
    company.verificationRequestedAt = new Date();
    await company.save();
    return company;
  },
};
