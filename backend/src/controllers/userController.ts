import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { userService } from '@services/userService';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { updateProfileSchema, updateUserSchema } from '@validations/profile';

export const userController = {
  getMe: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const profile = await userService.getProfile(userId);

    successResponse.ok(res, { user: profile }, 'USER_LOGGED_IN');
  }),

  updateMe: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { userName, email, currentPassword, newPassword, notificationPreferences } = req.body;

    const profile = await userService.updateUser(userId, {
      userName,
      email,
      currentPassword,
      newPassword,
      notificationPreferences,
    });

    successResponse.ok(res, { user: profile }, 'PROFILE_UPDATED');
  }),

  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const profile = await userService.getProfile(userId);

    successResponse.ok(res, { profile: profile.profile }, 'USER_LOGGED_IN');
  }),

  updateProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    const { theme, customization, profileImageId, notificationPreferences } = req.body;

    const profile = await userService.updateProfile(userId, {
      theme,
      customization,
      profileImageId,
      notificationPreferences,
    });

    successResponse.ok(res, { profile: profile.profile }, 'PROFILE_UPDATED');
  }),
};
