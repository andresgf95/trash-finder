import { Router } from 'express';
import { reportController } from '@controllers/reportController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { reportObjectSchema, reportObjectParamSchema } from '@validations/report';

const router = Router();

router.post(
  '/:id/report',
  authMiddleware,
  validate(reportObjectSchema),
  reportController.createReport
);

router.get('/my-reports', authMiddleware, reportController.getMyReports);

router.get(
  '/:id/reports',
  authMiddleware,
  validate(reportObjectParamSchema),
  reportController.getObjectReports
);

export default router;
