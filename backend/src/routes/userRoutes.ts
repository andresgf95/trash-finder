import { Router } from 'express';
import { userController } from '@controllers/userController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { updateProfileSchema, updateUserSchema } from '@validations/profile';

const router = Router();

router.get('/me', authMiddleware, userController.getMe);

router.put('/me', authMiddleware, validate(updateUserSchema), userController.updateMe);

router.get('/profile', authMiddleware, userController.getProfile);

router.put('/profile', authMiddleware, validate(updateProfileSchema), userController.updateProfile);

export default router;
