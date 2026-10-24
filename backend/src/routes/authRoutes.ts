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

const router = Router();

router.post('/register', registerRateLimiter, validate(registerSchema), authController.register);

router.post('/login', loginRateLimiter, validate(loginSchema), authController.login);

router.post('/refresh', refreshTokenRateLimiter, validate(refreshSchema), authController.refresh);

router.post('/logout', authMiddleware, validate(logoutSchema), authController.logout);

router.post('/revoke-all', authMiddleware, authController.revokeAll);

router.get('/me', authMiddleware, authController.me);

export default router;
