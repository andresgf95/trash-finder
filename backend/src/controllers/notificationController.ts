import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { successResponse } from '@utils/apiResponse';
import { notificationService } from '@services/notificationService';

export const notificationController = {
  list: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const notifications = await notificationService.listMine(req.user!.userId);
    const unreadCount = await notificationService.unreadCount(req.user!.userId);
    successResponse.ok(res, { notifications, unreadCount });
  }),
  read: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const notification = await notificationService.markRead(
      req.user!.userId,
      Number(req.params.id)
    );
    successResponse.ok(res, { notification });
  }),
  readAll: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const updated = await notificationService.markAllRead(req.user!.userId);
    successResponse.ok(res, { updated });
  }),
};
