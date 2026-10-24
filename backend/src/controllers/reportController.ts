import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { reportService } from '@services/reportService';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { reportObjectSchema } from '@validations/report';

export const reportController = {
  createReport: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const { reason, details } = req.body;
    const reporterId = req.user!.userId;

    const report = await reportService.createReport(
      reporterId,
      Number(id),
      reason,
      details ?? undefined
    );

    successResponse.created(res, { report }, 'REPORT_CREATED');
  }),

  getObjectReports: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const cursor = req.query.cursor as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

    const result = await reportService.getReports(Number(id), cursor, limit);

    successResponse.ok(res, { reports: result.data }, 'REPORTS_LISTED', {
      pagination: {
        nextCursor: result.nextCursor ?? undefined,
        hasMore: result.hasMore,
      },
    });
  }),

  getMyReports: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const reporterId = req.user!.userId;
    const cursor = req.query.cursor as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

    const result = await reportService.getUserReports(reporterId, cursor, limit);

    successResponse.ok(res, { reports: result.data }, 'REPORTS_LISTED', {
      pagination: {
        nextCursor: result.nextCursor ?? undefined,
        hasMore: result.hasMore,
      },
    });
  }),
};
