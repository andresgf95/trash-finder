import { Router } from 'express';
import { authMiddleware, optionalAuthMiddleware, roleMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import {
  companyIdSchema,
  companySlugSchema,
  createCompanySchema,
  updateCompanySchema,
} from '@validations/circular';
import { companyController } from '@controllers/companyController';

const router = Router();
router.post('/', authMiddleware, validate(createCompanySchema), companyController.create);
router.get('/me/dashboard', authMiddleware, companyController.dashboard);
router.post(
  '/:id/verify/request',
  authMiddleware,
  validate(companyIdSchema),
  companyController.requestVerification
);
router.post(
  '/:id/verify',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  validate(companyIdSchema),
  companyController.verify
);
router.put('/:id', authMiddleware, validate(updateCompanySchema), companyController.update);
router.get(
  '/:slug',
  optionalAuthMiddleware,
  validate(companySlugSchema),
  companyController.getProfile
);
export default router;
