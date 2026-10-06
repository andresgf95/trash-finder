import { Router } from 'express';
import { fileController } from '@controllers/fileController';
import { authMiddleware, optionalAuthMiddleware } from '@middlewares/auth';
import { validate } from '@middlewares/validation';
import { fileIdParamSchema } from '@validations/file';

const router = Router();

router.get('/:id', optionalAuthMiddleware, validate(fileIdParamSchema), fileController.serveFile);

router.delete('/:id', authMiddleware, validate(fileIdParamSchema), fileController.deleteFile);

export default router;