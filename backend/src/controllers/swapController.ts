import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { successResponse } from '@utils/apiResponse';
import { swapService } from '@services/swapService';

export const swapController = {
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swap = await swapService.create(req.user!.userId, req.body);
    successResponse.created(res, { swap });
  }),
  mine: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swaps = await swapService.listMine(req.user!.userId);
    successResponse.ok(res, { swaps });
  }),
  metrics: asyncHandler(async (_req: AuthenticatedRequest, res: Response) => {
    successResponse.ok(res, await swapService.metrics());
  }),
  accept: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swap = await swapService.transition(Number(req.params.id), req.user!.userId, 'accept');
    successResponse.ok(res, { swap });
  }),
  reject: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swap = await swapService.transition(Number(req.params.id), req.user!.userId, 'reject');
    successResponse.ok(res, { swap });
  }),
  cancel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swap = await swapService.transition(Number(req.params.id), req.user!.userId, 'cancel');
    successResponse.ok(res, { swap });
  }),
  complete: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const swap = await swapService.transition(Number(req.params.id), req.user!.userId, 'complete');
    successResponse.ok(res, { swap });
  }),
};
