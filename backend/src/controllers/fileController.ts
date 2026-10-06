import { Response } from 'express';
import { AuthenticatedRequest } from '@middlewares/auth';
import { asyncHandler } from '@middlewares/errorHandler';
import { fileService } from '@services/fileService';
import { File } from '@models';
import { successResponse, errorResponse } from '@utils/apiResponse';
import { NotFoundError, AuthorizationError } from '@middlewares/errorHandler';
import { fileIdParamSchema } from '@validations/file';

export const fileController = {
  serveFile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };

    const file = await File.findByPk(Number(id));

    if (!file) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Ficheiro non atopado');
      return;
    }

    const filePath = fileService.getFilePath(file.path);

    if (!fileService.fileExists(file.path)) {
      errorResponse.notFound(res, 'NOT_FOUND', 'Ficheiro non atopado no servidor');
      return;
    }

    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);
    res.sendFile(filePath);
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
    }

    await fileService.deleteFile(file.path);
    await file.destroy();

    successResponse.noContent(res, 'FILE_DELETED');
  })
};