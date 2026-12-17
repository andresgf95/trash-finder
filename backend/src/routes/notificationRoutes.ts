import { Router } from 'express';
import { authMiddleware } from '@middlewares/auth';
import { notificationController } from '@controllers/notificationController';
import { validate } from '@middlewares/validation';
import { swapIdSchema } from '@validations/circular';
import { asyncHandler } from '@middlewares/errorHandler';
import { paginationQuerySchema } from '@validations/pagination';

const router = Router();
router.use(authMiddleware);
router.get('/', validate(paginationQuerySchema), asyncHandler(notificationController.list));
router.post('/read-all', asyncHandler(notificationController.readAll));
router.post('/:id/read', validate(swapIdSchema), asyncHandler(notificationController.read));
export default router;
