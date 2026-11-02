import { Router } from 'express';
import { userController } from '@controllers/userController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { updateProfileSchema, updateUserSchema } from '@validations/profile';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.get('/me', authMiddleware, asyncHandler(userController.getMe));

router.put(
  '/me',
  authMiddleware,
  validate(updateUserSchema),
  asyncHandler(userController.updateMe)
);

router.get('/profile', authMiddleware, asyncHandler(userController.getProfile));

router.put(
  '/profile',
  authMiddleware,
  validate(updateProfileSchema),
  asyncHandler(userController.updateProfile)
);

export default router;
