import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { successResponse } from '@utils/apiResponse';
import { impactService } from '@services/impactService';

export const impactController = {
  user: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    successResponse.ok(res, await impactService.forUser(req.user!.userId));
  }),
  company: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    successResponse.ok(res, await impactService.forCompany(Number(req.params.id)));
  }),
  global: asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    successResponse.ok(res, await impactService.global());
  }),
  leaderboard: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { type, period, limit } = req.query as unknown as {
      type: 'users' | 'companies';
      period: 'week' | 'month' | 'year';
      limit: number;
    };
    successResponse.ok(res, await impactService.leaderboard(type, period, Number(limit)));
  }),
};
