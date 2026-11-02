import { Router } from 'express';
import { savedListController } from '@controllers/savedListController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { savedListObjectIdSchema } from '@validations/profile';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.get('/', authMiddleware, asyncHandler(savedListController.getSavedList));

router.post(
  '/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  asyncHandler(savedListController.addToSavedList)
);

router.delete(
  '/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  asyncHandler(savedListController.removeFromSavedList)
);

router.get(
  '/check/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  asyncHandler(savedListController.checkSaved)
);

export default router;
