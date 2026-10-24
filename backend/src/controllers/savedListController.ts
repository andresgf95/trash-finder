import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { savedListService } from '@services/savedListService';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { savedListObjectIdSchema } from '@validations/profile';

export const savedListController = {
  getSavedList: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const objects = await savedListService.getSavedList(userId);

    successResponse.ok(res, { objects }, 'SAVED_LISTED');
  }),

  addToSavedList: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { objectId } = req.params as { objectId: string };
    const userId = req.user!.userId;

    const object = await savedListService.addToSavedList(userId, Number(objectId));

    successResponse.created(res, { object }, 'SAVED_ADDED');
  }),

  removeFromSavedList: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { objectId } = req.params as { objectId: string };
    const userId = req.user!.userId;

    await savedListService.removeFromSavedList(userId, Number(objectId));

    successResponse.noContent(res, 'SAVED_REMOVED');
  }),

  checkSaved: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { objectId } = req.params as { objectId: string };
    const userId = req.user!.userId;

    const isSaved = await savedListService.isSaved(userId, Number(objectId));

    successResponse.ok(res, { isSaved }, 'SAVED_LISTED');
  }),
};
