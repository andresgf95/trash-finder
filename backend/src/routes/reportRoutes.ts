import { Router } from 'express';
import { reportController } from '@controllers/reportController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { reportObjectSchema, reportObjectParamSchema } from '@validations/report';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.post(
  '/:id/report',
  authMiddleware,
  validate(reportObjectSchema),
  asyncHandler(reportController.createReport)
);

router.get('/my-reports', authMiddleware, asyncHandler(reportController.getMyReports));

router.get(
  '/:id/reports',
  authMiddleware,
  validate(reportObjectParamSchema),
  asyncHandler(reportController.getObjectReports)
);

export default router;
