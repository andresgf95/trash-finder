import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { fileService } from '@services/fileService';
import { File } from '@models';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { ValidationError } from '@middlewares/errorHandler';
import { fileRepository } from '@repositories/fileRepository';
import { FILE_CONSTRAINTS } from '@utils/constants';
import { v4 as uuidv4 } from 'uuid';
import {
  detectImageMimeType,
  extensionForMimeType,
  sanitizeDownloadName,
} from '@utils/fileValidation';

export const fileController = {
  uploadFiles: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];

    if (files.length === 0) {
      errorResponse.badRequest(res, 'VALIDATION_FAILED', 'Debes subir polo menos un ficheiro');
      return;
    }

    if (files.length > FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT) {
      errorResponse.badRequest(
        res,
        'VALIDATION_FAILED',
        `Máximo ${FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT} ficheiros`
      );
      return;
    }

    const savedPaths: string[] = [];
    const savedFiles: File[] = [];
    try {
      for (const file of files) {
        const mimeType = detectImageMimeType(file.buffer);
        if (!mimeType || mimeType !== file.mimetype) {
          throw new ValidationError(
            `O ficheiro ${file.originalname} non coincide co seu tipo de contido`
          );
        }
        const filename = `${uuidv4()}${extensionForMimeType(mimeType)}`;
        const relativePath = `/uploads/${filename}`;
        savedPaths.push(relativePath);
        await fileService.saveFile(file.buffer, filename, mimeType);
        const savedFile = await fileRepository.createFile({
          objectId: null,
          filename,
          originalName: file.originalname,
          mimeType,
          size: file.size,
          path: relativePath,
        });
        savedFiles.push(savedFile);
      }
    } catch (error) {
      const cleanupResults = await Promise.allSettled([
        ...savedFiles.map(file => file.destroy()),
        ...savedPaths.map(filePath => fileService.deleteFile(filePath)),
      ]);
      const cleanupErrors = cleanupResults.flatMap(result =>
        result.status === 'rejected' ? [result.reason] : []
      );
      if (cleanupErrors.length > 0) {
        throw new AggregateError(
          [error, ...cleanupErrors],
          'File upload failed and stored files could not all be removed'
        );
      }
      throw error;
    }

    successResponse.created(res, { files: savedFiles }, 'FILE_UPLOADED');
  }),

  serveFile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };

    const file = await File.findByPk(Number(id));

    if (!file) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Ficheiro non atopado');
      return;
    }

    if (!FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(file.mimeType)) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Tipo de ficheiro non permitido');
      return;
    }

    const contents = await fileService.readFile(file.path);
    if (!contents) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Ficheiro non atopado no servidor');
      return;
    }

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${sanitizeDownloadName(file.originalName)}"`
    );
    res.send(contents);
  }),

  deleteFile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const userId = req.user!.userId;

    const file = await File.findByPk(Number(id));

    if (!file) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Ficheiro non atopado');
      return;
    }

    if (file.objectId) {
      const object = await file.getObject();
      if (object && object.userId !== userId) {
        errorResponse.forbidden(res, 'FORBIDDEN', 'Non podes eliminar este ficheiro');
        return;
      }
    } else if (file.userProfiles && file.userProfiles.length > 0) {
      const profile = file.userProfiles[0];
      if (profile && profile.userId !== userId) {
        errorResponse.forbidden(res, 'FORBIDDEN', 'Non podes eliminar este ficheiro');
        return;
      }
    } else {
      errorResponse.forbidden(res, 'FORBIDDEN', 'Este ficheiro non ten un propietario asociado');
      return;
    }

    await fileService.deleteFile(file.path);
    await file.destroy();

    successResponse.noContent(res, 'FILE_DELETED');
  }),
};
