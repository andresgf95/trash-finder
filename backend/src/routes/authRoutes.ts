import { Router } from 'express';
import { authController } from '@controllers/authController';
import { validate } from '@middlewares/validation';
import { authMiddleware } from '@middlewares/auth';
import {
  loginRateLimiter,
  registerRateLimiter,
  refreshTokenRateLimiter,
} from '@middlewares/rateLimiter';
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from '@validations/auth';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.post(
  '/register',
  registerRateLimiter,
  validate(registerSchema),
  asyncHandler(authController.register)
);

router.post('/login', loginRateLimiter, validate(loginSchema), asyncHandler(authController.login));

router.post(
  '/refresh',
  refreshTokenRateLimiter,
  validate(refreshSchema),
  asyncHandler(authController.refresh)
);

router.post('/logout', authMiddleware, validate(logoutSchema), asyncHandler(authController.logout));

router.post('/revoke-all', authMiddleware, asyncHandler(authController.revokeAll));

router.get('/me', authMiddleware, asyncHandler(authController.me));

export default router;
