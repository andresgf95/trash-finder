import { Router } from 'express';
import { authMiddleware } from '@middlewares/auth';
import { notificationController } from '@controllers/notificationController';
import { validate } from '@middlewares/validation';
import { swapIdSchema } from '@validations/circular';

const router = Router();
router.use(authMiddleware);
router.get('/', notificationController.list);
router.post('/read-all', notificationController.readAll);
router.post('/:id/read', validate(swapIdSchema), notificationController.read);
export default router;
