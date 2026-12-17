import { Company, User } from '@models';
import { AuthorizationError, ConflictError, NotFoundError } from '@errors';
import { Op } from 'sequelize';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';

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
    const company = await Company.findOne({
      where: { slug },
      attributes: {
        exclude: [
          'verificationReviewedByUserId',
          'verificationReviewedAt',
          'verificationReviewNote',
        ],
      },
    });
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
    await this.assertReviewer(userId);
    if (company.verificationStatus !== 'pending') {
      throw new ConflictError('Só se poden revisar solicitudes pendentes');
    }
    company.verified = true;
    company.verifiedAt = new Date();
    company.verificationStatus = 'approved';
    company.verifiedByUserId = userId;
    company.verificationReviewedByUserId = userId;
    company.verificationReviewedAt = company.verifiedAt;
    company.verificationReviewNote = null;
    await company.save();
    return company;
  },

  async rejectVerification(userId: number, id: number, reason: string) {
    const company = await Company.findByPk(id);
    if (!company) throw new NotFoundError('Empresa non atopada');
    await this.assertReviewer(userId);
    if (company.verificationStatus !== 'pending') {
      throw new ConflictError('Só se poden revisar solicitudes pendentes');
    }
    const reviewedAt = new Date();
    company.verified = false;
    company.verifiedAt = null;
    company.verifiedByUserId = null;
    company.verificationStatus = 'rejected';
    company.verificationReviewedByUserId = userId;
    company.verificationReviewedAt = reviewedAt;
    company.verificationReviewNote = reason;
    await company.save();
    return company;
  },

  async listVerificationQueue(cursor?: string, limit = 20) {
    const order: Array<[string, 'ASC' | 'DESC']> = [
      ['verification_requested_at', 'ASC'],
      ['id', 'ASC'],
    ];
    const pagination = applyCursorPagination({
      cursor,
      limit,
      order,
      cursorFields: ['verification_requested_at', 'id'],
    });
    const cursorWhere = buildCursorWhereClause(cursor, ['verification_requested_at', 'id'], order);
    const where = cursorWhere
      ? { [Op.and]: [{ verificationStatus: 'pending' }, cursorWhere] }
      : { verificationStatus: 'pending' };
    const companies = await Company.findAll({
      where,
      include: [{ association: 'user', attributes: ['id', 'userName', 'email'] }],
      order,
      limit: pagination.limit,
    });
    const data = companies.slice(0, limit);
    const lastCompany = data[data.length - 1];
    const hasMore = companies.length > limit;
    return {
      data,
      hasMore,
      nextCursor:
        hasMore && lastCompany?.verificationRequestedAt
          ? encodeCursor(
              {
                verification_requested_at: lastCompany.verificationRequestedAt,
                id: lastCompany.id,
              },
              ['verification_requested_at', 'id']
            )
          : null,
    };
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
    if (company.verificationStatus === 'pending') {
      throw new ConflictError('A solicitude xa está pendente de revisión');
    }
    company.verificationStatus = 'pending';
    company.verificationRequestedAt = new Date();
    company.verificationReviewedByUserId = null;
    company.verificationReviewedAt = null;
    company.verificationReviewNote = null;
    company.verifiedByUserId = null;
    company.verifiedAt = null;
    company.verified = false;
    await company.save();
    return company;
  },

  async assertReviewer(userId: number) {
    const reviewer = await User.findByPk(userId, { attributes: ['role'] });
    if (!reviewer || !['moderator', 'admin'].includes(reviewer.role)) {
      throw new AuthorizationError('Só un moderador pode revisar solicitudes');
    }
  },
};
