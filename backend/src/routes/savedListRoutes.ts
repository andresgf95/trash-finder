import { Router } from 'express';
import { savedListController } from '@controllers/savedListController';
import { authMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { savedListObjectIdSchema } from '@validations/profile';

const router = Router();

router.get('/', authMiddleware, savedListController.getSavedList);

router.post(
  '/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  savedListController.addToSavedList
);

router.delete(
  '/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  savedListController.removeFromSavedList
);

router.get(
  '/check/:objectId',
  authMiddleware,
  validate(savedListObjectIdSchema),
  savedListController.checkSaved
);

export default router;
