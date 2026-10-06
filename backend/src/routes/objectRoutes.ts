import { Router } from 'express';
import { objectController } from '@controllers/objectController';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { uploadMemoryArray, handleMulterError } from '@middlewares/upload';
import { FILE_CONSTRAINTS } from '@utils/constants';
import {
  createObjectSchema,
  updateObjectSchema,
  objectIdParamSchema,
  feedQuerySchema,
  searchObjectsSchema
} from '@validations/object';

const router = Router();

router.get('/', optionalAuthMiddleware, validate(feedQuerySchema), objectController.getFeed);

router.get('/search', optionalAuthMiddleware, validate(searchObjectsSchema), objectController.searchFeed);

router.get('/:id', optionalAuthMiddleware, validate(objectIdParamSchema), objectController.getById);

router.post(
  '/',
  authMiddleware,
  uploadMemoryArray('images', FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT),
  handleMulterError,
  validate(createObjectSchema),
  objectController.create
);

router.put(
  '/:id',
  authMiddleware,
  validate(updateObjectSchema),
  objectController.update
);

router.delete(
  '/:id',
  authMiddleware,
  validate(objectIdParamSchema),
  objectController.delete
);

export default router;