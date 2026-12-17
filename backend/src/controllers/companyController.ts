import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { successResponse } from '@utils/apiResponse';
import { companyService } from '@services/companyService';
import { paginationQueryParamsSchema } from '@validations/pagination';

export const companyController = {
  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.getBySlug(String(req.params.slug));
    successResponse.ok(res, { company });
  }),
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.create(req.user!.userId, req.body);
    successResponse.created(res, { company });
  }),
  update: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.update(req.user!.userId, Number(req.params.id), req.body);
    successResponse.ok(res, { company });
  }),
  dashboard: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.dashboard(req.user!.userId);
    successResponse.ok(res, { company });
  }),
  verify: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.verify(req.user!.userId, Number(req.params.id));
    successResponse.ok(res, { company });
  }),
  moderationQueue: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { cursor, limit } = paginationQueryParamsSchema.parse(req.query);
    const result = await companyService.listVerificationQueue(cursor, limit);
    successResponse.ok(
      res,
      { companies: result.data, nextCursor: result.nextCursor, hasMore: result.hasMore },
      undefined,
      { pagination: { nextCursor: result.nextCursor ?? undefined, hasMore: result.hasMore } }
    );
  }),
  reviewVerification: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { decision, reason } = req.body as { decision: 'approved' | 'rejected'; reason?: string };
    const company =
      decision === 'approved'
        ? await companyService.verify(req.user!.userId, Number(req.params.id))
        : await companyService.rejectVerification(req.user!.userId, Number(req.params.id), reason!);
    successResponse.ok(res, { company });
  }),
  requestVerification: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.requestVerification(
      req.user!.userId,
      Number(req.params.id)
    );
    successResponse.ok(res, { company });
  }),
};
