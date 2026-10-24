import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { impactCompanySchema, impactLeaderboardSchema } from '@validations/circular';
import { impactController } from '@controllers/impactController';

const router = Router();
router.get('/user', authMiddleware, impactController.user);
router.get(
  '/company/:id',
  optionalAuthMiddleware,
  validate(impactCompanySchema),
  impactController.company
);
router.get('/global', optionalAuthMiddleware, impactController.global);
router.get(
  '/leaderboard',
  optionalAuthMiddleware,
  validate(impactLeaderboardSchema),
  impactController.leaderboard
);
export default router;
