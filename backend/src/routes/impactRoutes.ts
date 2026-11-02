import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { impactCompanySchema, impactLeaderboardSchema } from '@validations/circular';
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
router.get(
  '/leaderboard',
  optionalAuthMiddleware,
  validate(impactLeaderboardSchema),
  asyncHandler(impactController.leaderboard)
);
export default router;
