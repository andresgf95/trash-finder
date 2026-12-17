import { Company, ImpactMetrics, Object, Swap } from '@models';
import { NotFoundError } from '@errors';
import { Op, fn, col } from 'sequelize';
import { sequelize } from '@config/database';

function getPeriodRange(period: 'week' | 'month' | 'year', now = new Date()) {
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);

  if (period === 'week') {
    const daysSinceMonday = (start.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  } else if (period === 'month') {
    start.setUTCDate(1);
  } else {
    start.setUTCMonth(0, 1);
  }

  const end = new Date(start);
  if (period === 'week') end.setUTCDate(end.getUTCDate() + 7);
  if (period === 'month') end.setUTCMonth(end.getUTCMonth() + 1);
  if (period === 'year') end.setUTCFullYear(end.getUTCFullYear() + 1);

  return { start, end };
}

export const impactService = {
  async forUser(userId: number) {
    const [objectMetrics, completedSwapsCount] = await Promise.all([
      aggregate({ userId }),
      Swap.count({
        where: {
          status: 'completed',
          [Op.or]: [{ proposerId: userId }, { receiverId: userId }],
        },
      }),
    ]);
    return { ...objectMetrics, completedSwapsCount };
  },
  async forCompany(companyId: number) {
    const company = await Company.findByPk(companyId);
    if (!company) throw new NotFoundError('Empresa non atopada');
    return aggregate({ companyId });
  },
  async global() {
    const [objectMetrics, completedSwapsCount] = await Promise.all([
      aggregate({}),
      Swap.count({ where: { status: 'completed' } }),
    ]);
    return { ...objectMetrics, completedSwapsCount };
  },
  async materialize(period: 'week' | 'month' | 'year' = 'month') {
    const { start: periodStartDate, end } = getPeriodRange(period);
    const periodEnd = new Date(end.getTime() - 24 * 60 * 60 * 1000);

    return sequelize.transaction(async transaction => {
      const objects = (await Object.findAll({
        where: {
          availability: 'transferred',
          transferredAt: { [Op.gte]: periodStartDate, [Op.lt]: end },
        },
        attributes: ['userId', 'companyId', [fn('COUNT', col('id')), 'objectsCount']],
        group: ['userId', 'companyId'],
        raw: true,
        transaction,
      })) as unknown as Array<{
        userId: number;
        companyId: number | null;
        objectsCount: number | string;
      }>;

      const aggregates = new Map<
        string,
        {
          entityType: 'user' | 'company' | 'global';
          entityId: number;
          objectsCount: number;
        }
      >();

      const add = (
        entityType: 'user' | 'company' | 'global',
        entityId: number,
        objectsCount: number
      ) => {
        const key = `${entityType}:${entityId}`;
        const current = aggregates.get(key) ?? { entityType, entityId, objectsCount: 0 };
        current.objectsCount += objectsCount;
        aggregates.set(key, current);
      };

      for (const object of objects) {
        const count = Number(object.objectsCount);
        add('user', object.userId, count);
        if (object.companyId) add('company', object.companyId, count);
        add('global', 0, count);
      }

      await ImpactMetrics.destroy({
        where: {
          entityType: { [Op.in]: ['user', 'company', 'global'] },
          periodStart: periodStartDate,
          periodEnd,
        },
        transaction,
      });

      if (aggregates.size > 0) {
        await ImpactMetrics.bulkCreate(
          [...aggregates.values()].map(aggregate => ({
            ...aggregate,
            periodStart: periodStartDate,
            periodEnd,
            totalKg: 0,
            co2eKg: 0,
            wasteKg: 0,
            waterLiters: 0,
            livesExtendedYears: 0,
          })),
          { transaction }
        );
      }

      return aggregates.size;
    });
  },
};

async function aggregate(where: { userId?: number; companyId?: number }) {
  const rows = await Object.findAll({
    where: {
      availability: 'transferred',
      transferredAt: { [Op.not]: null },
      ...(where.userId ? { userId: where.userId } : {}),
      ...(where.companyId ? { companyId: where.companyId } : {}),
    },
    attributes: [[fn('COUNT', col('id')), 'objectsCount']],
    raw: true,
  });
  const row = (rows[0] ?? {}) as unknown as Record<string, number | string>;
  return {
    objectsCount: Number(row.objectsCount ?? 0),
  };
}
