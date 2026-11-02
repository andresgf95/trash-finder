import { Company, ImpactMetrics, Object } from '@models';
import { NotFoundError } from '@errors';
import { Op, fn, col } from 'sequelize';

const periodStart = (period: 'week' | 'month' | 'year'): Date => {
  const date = new Date();
  if (period === 'week') date.setDate(date.getDate() - 7);
  if (period === 'month') date.setMonth(date.getMonth() - 1);
  if (period === 'year') date.setFullYear(date.getFullYear() - 1);
  return date;
};

export const impactService = {
  async forUser(userId: number) {
    return aggregate({ userId });
  },
  async forCompany(companyId: number) {
    const company = await Company.findByPk(companyId);
    if (!company) throw new NotFoundError('Empresa non atopada');
    return aggregate({ companyId });
  },
  async global() {
    return aggregate({});
  },
  async leaderboard(type: 'users' | 'companies', period: 'week' | 'month' | 'year', limit: number) {
    const entityType = type === 'users' ? 'user' : 'company';
    return ImpactMetrics.findAll({
      where: { entityType, periodStart: { [Op.gte]: periodStart(period) } },
      order: [['co2eKg', 'DESC']],
      limit,
    });
  },

  async materialize(period: 'week' | 'month' | 'year' = 'month') {
    const periodEnd = new Date();
    const periodStartDate = periodStart(period);
    const objects = await Object.findAll({
      where: { createdAt: { [Op.gte]: periodStartDate } },
      attributes: ['userId', 'companyId', 'estimatedWeightKg', 'estimatedCo2eKg'],
      raw: true,
    });

    const aggregates = new Map<
      string,
      {
        entityType: 'user' | 'company' | 'global';
        entityId: number;
        objectsCount: number;
        totalKg: number;
        co2eKg: number;
      }
    >();

    const add = (
      entityType: 'user' | 'company' | 'global',
      entityId: number,
      weight: number,
      co2e: number
    ) => {
      const key = `${entityType}:${entityId}`;
      const current = aggregates.get(key) ?? {
        entityType,
        entityId,
        objectsCount: 0,
        totalKg: 0,
        co2eKg: 0,
      };
      current.objectsCount += 1;
      current.totalKg += weight;
      current.co2eKg += co2e;
      aggregates.set(key, current);
    };

    for (const object of objects as Array<{
      userId: number;
      companyId: number | null;
      estimatedWeightKg: number | string | null;
      estimatedCo2eKg: number | string | null;
    }>) {
      const weight = Number(object.estimatedWeightKg ?? 0);
      const co2e = Number(object.estimatedCo2eKg ?? 0);
      add('user', object.userId, weight, co2e);
      if (object.companyId) add('company', object.companyId, weight, co2e);
      add('global', 0, weight, co2e);
    }

    for (const aggregate of aggregates.values()) {
      await ImpactMetrics.upsert({
        ...aggregate,
        periodStart: periodStartDate,
        periodEnd,
        wasteKg: aggregate.totalKg,
        waterLiters: 0,
        livesExtendedYears: 0,
      });
    }

    return aggregates.size;
  },
};

async function aggregate(where: { userId?: number; companyId?: number }) {
  const rows = await Object.findAll({
    where: {
      ...(where.userId ? { userId: where.userId } : {}),
      ...(where.companyId ? { companyId: where.companyId } : {}),
    },
    attributes: [
      [fn('COUNT', col('id')), 'objectsCount'],
      [fn('COALESCE', fn('SUM', col('estimated_weight_kg')), 0), 'totalKg'],
      [fn('COALESCE', fn('SUM', col('estimated_co2e_kg')), 0), 'co2eKg'],
    ],
    raw: true,
  });
  const row = (rows[0] ?? {}) as unknown as Record<string, number | string>;
  return {
    objectsCount: Number(row.objectsCount ?? 0),
    totalKg: Number(row.totalKg ?? 0),
    co2eKg: Number(row.co2eKg ?? 0),
    wasteKg: Number(row.totalKg ?? 0),
    waterLiters: 0,
    livesExtendedYears: 0,
  };
}
