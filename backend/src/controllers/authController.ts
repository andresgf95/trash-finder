import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { authService } from '@services/authService';
import { successResponse } from '@utils/apiResponse';
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from '@validations/auth';

export const authController = {
  register: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { userName, email, password } = req.body;

    const result = await authService.register({
      userName,
      email,
      password,
      userAgent: req.get('user-agent'),
      ipAddress: req.ip,
    });

    successResponse.created(
      res,
      {
        user: result.user,
        tokens: result.tokens,
      },
      'USER_REGISTERED'
    );
  }),

  login: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { email, password } = req.body;

    const result = await authService.login({
      email,
      password,
      userAgent: req.get('user-agent'),
      ipAddress: req.ip,
    });

    successResponse.ok(
      res,
      {
        user: result.user,
        tokens: result.tokens,
      },
      'USER_LOGGED_IN'
    );
  }),

  refresh: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { refreshToken } = req.body;

    const tokens = await authService.refreshTokens({
      refreshToken,
      userAgent: req.get('user-agent'),
      ipAddress: req.ip,
    });

    successResponse.ok(res, { tokens }, 'TOKEN_REFRESHED');
  }),

  logout: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { refreshToken } = req.body;
    const userId = req.user!.userId;

    await authService.logout({
      refreshToken,
      userId,
      revokeAll: !refreshToken,
    });

    successResponse.ok(res, null, 'USER_LOGGED_OUT');
  }),

  revokeAll: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    await authService.revokeAllUserTokens(userId);

    successResponse.ok(res, null, 'USER_LOGGED_OUT');
  }),

  me: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;

    const user = await authService.getUserById(userId);

    successResponse.ok(res, { user }, 'USER_LOGGED_IN');
  }),
};
