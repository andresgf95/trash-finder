import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware, roleMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import {
  companyIdSchema,
  companySlugSchema,
  createCompanySchema,
  updateCompanySchema,
  verificationReviewSchema,
} from '@validations/circular';
import { companyController } from '@controllers/companyController';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();
router.post(
  '/',
  authMiddleware,
  validate(createCompanySchema),
  asyncHandler(companyController.create)
);
router.get('/me/dashboard', authMiddleware, asyncHandler(companyController.dashboard));
router.get(
  '/moderation/verifications',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  asyncHandler(companyController.moderationQueue)
);
router.post(
  '/:id/verification-review',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  validate(verificationReviewSchema),
  asyncHandler(companyController.reviewVerification)
);
router.post(
  '/:id/verify/request',
  authMiddleware,
  validate(companyIdSchema),
  asyncHandler(companyController.requestVerification)
);
router.post(
  '/:id/verify',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  validate(companyIdSchema),
  asyncHandler(companyController.verify)
);
router.put(
  '/:id',
  authMiddleware,
  validate(updateCompanySchema),
  asyncHandler(companyController.update)
);
router.get(
  '/:slug',
  optionalAuthMiddleware,
  validate(companySlugSchema),
  asyncHandler(companyController.getProfile)
);
export default router;
