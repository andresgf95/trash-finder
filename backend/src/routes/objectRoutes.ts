import { Router } from 'express';
import { objectController } from '@controllers/objectController';
import { authMiddleware, optionalAuthMiddleware, roleMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { uploadMemoryArray, handleMulterError } from '@middlewares/upload';
import { FILE_CONSTRAINTS } from '@utils/constants';
import {
  createObjectSchema,
  updateObjectSchema,
  objectIdParamSchema,
  feedQuerySchema,
  searchObjectsSchema,
  businessExcessReviewSchema,
} from '@validations/object';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.get(
  '/moderation/business-excess',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  asyncHandler(objectController.moderationQueue)
);
router.post(
  '/:id/moderation-review',
  authMiddleware,
  roleMiddleware('moderator', 'admin'),
  validate(businessExcessReviewSchema),
  asyncHandler(objectController.reviewBusinessExcess)
);
router.get(
  '/',
  optionalAuthMiddleware,
  validate(feedQuerySchema),
  asyncHandler(objectController.getFeed)
);

router.get(
  '/search',
  optionalAuthMiddleware,
  validate(searchObjectsSchema),
  asyncHandler(objectController.searchFeed)
);

router.get(
  '/:id',
  optionalAuthMiddleware,
  validate(objectIdParamSchema),
  asyncHandler(objectController.getById)
);

router.post(
  '/',
  authMiddleware,
  uploadMemoryArray('images', FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT),
  handleMulterError,
  validate(createObjectSchema),
  asyncHandler(objectController.create)
);

router.put(
  '/:id',
  authMiddleware,
  validate(updateObjectSchema),
  asyncHandler(objectController.update)
);

router.delete(
  '/:id',
  authMiddleware,
  validate(objectIdParamSchema),
  asyncHandler(objectController.delete)
);

export default router;
