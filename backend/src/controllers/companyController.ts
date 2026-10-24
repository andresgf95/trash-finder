import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { successResponse } from '@utils/apiResponse';
import { companyService } from '@services/companyService';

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
  requestVerification: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.requestVerification(
      req.user!.userId,
      Number(req.params.id)
    );
    successResponse.ok(res, { company });
  }),
};
