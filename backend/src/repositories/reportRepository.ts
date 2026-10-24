import type { WhereOptions, IncludeOptions } from 'sequelize';
import { Op } from 'sequelize';
import { Report, Object, User } from '@models';
import { BaseRepositoryImpl } from './baseRepository';
import type { PaginatedResult } from '@utils/pagination';
import { applyCursorPagination, buildCursorWhereClause, encodeCursor } from '@utils/pagination';

const reportInclude: IncludeOptions[] = [
  {
    association: 'object',
    required: true,
    include: [
      {
        association: 'author',
        attributes: ['id', 'userName'],
        include: [
          {
            association: 'profile',
            attributes: ['profileImageId'],
            include: [
              {
                association: 'profileImage',
                attributes: ['id', 'filename', 'path', 'mimeType', 'originalName'],
                required: false,
              },
            ],
            required: false,
          },
        ],
        required: true,
      },
      {
        association: 'location',
        required: false,
      },
    ],
  },
  {
    association: 'reporter',
    attributes: ['id', 'userName'],
    required: true,
  },
  {
    association: 'reviewer',
    attributes: ['id', 'userName'],
    required: false,
  },
];

export class ReportRepository extends BaseRepositoryImpl<Report> {
  constructor() {
    super(Report);
  }

  async createReport(data: {
    objectId: number;
    reporterId: number;
    reason: string;
    details?: string | null;
  }): Promise<Report> {
    return this.model.create(data);
  }

  async findByObjectAndReporter(objectId: number, reporterId: number): Promise<Report | null> {
    return this.model.findOne({
      where: { objectId, reporterId },
    });
  }

  async findByIdWithDetails(id: number): Promise<Report | null> {
    return this.model.findByPk(id, { include: reportInclude });
  }

  async findByObjectId(
    objectId: number,
    options: {
      cursor?: string;
      limit: number;
    }
  ): Promise<PaginatedResult<Report>> {
    const { cursor, limit } = options;

    const paginationOptions = applyCursorPagination({ cursor, limit });
    const whereClause = buildCursorWhereClause(
      cursor,
      ['created_at', 'id'],
      [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ]
    );

    const reports = await this.model.findAll({
      where: { objectId, ...whereClause },
      include: reportInclude,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: paginationOptions.limit,
      subQuery: false,
    });

    return {
      data: reports,
      nextCursor:
        reports.length > limit
          ? encodeCursor(
              {
                created_at: reports[limit - 1].createdAt,
                id: reports[limit - 1].id,
              },
              ['created_at', 'id']
            )
          : null,
      hasMore: reports.length > limit,
    };
  }

  async findByReporterId(
    reporterId: number,
    options: {
      cursor?: string;
      limit: number;
      status?: string;
    }
  ): Promise<PaginatedResult<Report>> {
    const { cursor, limit, status } = options;

    const paginationOptions = applyCursorPagination({ cursor, limit });
    const whereClause = buildCursorWhereClause(
      cursor,
      ['created_at', 'id'],
      [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ]
    );

    const where: WhereOptions = { reporterId, ...whereClause };
    if (status) where.status = status;

    const reports = await this.model.findAll({
      where,
      include: reportInclude,
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: paginationOptions.limit,
      subQuery: false,
    });

    return {
      data: reports,
      nextCursor:
        reports.length > limit
          ? encodeCursor(
              {
                created_at: reports[limit - 1].createdAt,
                id: reports[limit - 1].id,
              },
              ['created_at', 'id']
            )
          : null,
      hasMore: reports.length > limit,
    };
  }

  async updateStatus(
    id: number,
    data: {
      status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
      reviewedBy: number;
      reviewedAt: Date;
    }
  ): Promise<Report | null> {
    return this.update(id, data);
  }

  async countByObjectId(objectId: number): Promise<number> {
    return this.count({ objectId });
  }

  async countByStatus(status: string): Promise<number> {
    return this.count({ status });
  }

  async getUserReportStats(userId: number): Promise<{
    total: number;
    pending: number;
    reviewed: number;
    resolved: number;
    dismissed: number;
  }> {
    const [total, pending, reviewed, resolved, dismissed] = await Promise.all([
      this.count({ reporterId: userId }),
      this.count({ reporterId: userId, status: 'pending' }),
      this.count({ reporterId: userId, status: 'reviewed' }),
      this.count({ reporterId: userId, status: 'resolved' }),
      this.count({ reporterId: userId, status: 'dismissed' }),
    ]);

    return { total, pending, reviewed, resolved, dismissed };
  }
}

export const reportRepository = new ReportRepository();
