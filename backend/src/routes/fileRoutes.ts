import { Router } from 'express';
import { fileController } from '@controllers/fileController';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { fileIdParamSchema } from '@validations/file';
import { uploadMemoryArray, handleMulterError } from '@middlewares/upload';
import { FILE_CONSTRAINTS } from '@utils/constants';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.post(
  '/upload',
  authMiddleware,
  uploadMemoryArray('images', FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT),
  handleMulterError,
  asyncHandler(fileController.uploadFiles)
);

router.get(
  '/:id',
  optionalAuthMiddleware,
  validate(fileIdParamSchema),
  asyncHandler(fileController.serveFile)
);

router.delete(
  '/:id',
  authMiddleware,
  validate(fileIdParamSchema),
  asyncHandler(fileController.deleteFile)
);

export default router;
