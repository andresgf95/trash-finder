import { Router } from 'express';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { createSwapSchema, swapIdSchema } from '@validations/circular';
import { swapController } from '@controllers/swapController';
import { asyncHandler } from '@middlewares/errorHandler';
import { paginationQuerySchema } from '@validations/pagination';

const router = Router();
router.use(authMiddleware);
router.post('/', validate(createSwapSchema), asyncHandler(swapController.create));
router.get('/my', validate(paginationQuerySchema), asyncHandler(swapController.mine));
router.get('/metrics', asyncHandler(swapController.metrics));
router.post('/:id/accept', validate(swapIdSchema), asyncHandler(swapController.accept));
router.post('/:id/reject', validate(swapIdSchema), asyncHandler(swapController.reject));
router.post('/:id/cancel', validate(swapIdSchema), asyncHandler(swapController.cancel));
router.post('/:id/complete', validate(swapIdSchema), asyncHandler(swapController.complete));
export default router;
