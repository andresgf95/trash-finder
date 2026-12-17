import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { impactCompanySchema } from '@validations/circular';
import { impactController } from '@controllers/impactController';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();
router.get('/user', authMiddleware, asyncHandler(impactController.user));
router.get(
  '/company/:id',
  optionalAuthMiddleware,
  validate(impactCompanySchema),
  asyncHandler(impactController.company)
);
router.get('/global', optionalAuthMiddleware, asyncHandler(impactController.global));
export default router;
