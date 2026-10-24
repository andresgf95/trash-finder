import { Router } from 'express';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { createSwapSchema, swapIdSchema } from '@validations/circular';
import { swapController } from '@controllers/swapController';

const router = Router();
router.use(authMiddleware);
router.post('/', validate(createSwapSchema), swapController.create);
router.get('/my', swapController.mine);
router.get('/metrics', swapController.metrics);
router.post('/:id/accept', validate(swapIdSchema), swapController.accept);
router.post('/:id/reject', validate(swapIdSchema), swapController.reject);
router.post('/:id/cancel', validate(swapIdSchema), swapController.cancel);
router.post('/:id/complete', validate(swapIdSchema), swapController.complete);
export default router;
