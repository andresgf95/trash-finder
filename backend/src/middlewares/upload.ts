import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { getEnv } from '@config/env';
import { FILE_CONSTRAINTS } from '@utils/constants';
import { errorResponse } from '@utils/apiResponse';
import type { Request, Response, NextFunction } from 'express';

const env = getEnv();
type AllowedMimeType = (typeof FILE_CONSTRAINTS.ALLOWED_MIME_TYPES)[number];

function isAllowedMimeType(value: string): value is AllowedMimeType {
  return FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.some(mimeType => mimeType === value);
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, env.UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const filename = `${uuidv4()}.upload`;
    cb(null, filename);
  },
});

const memoryStorage = multer.memoryStorage();

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  if (!isAllowedMimeType(file.mimetype)) {
    cb(new Error('INVALID_FILE_TYPE'));
    return;
  }
  cb(null, true);
};

const limits = {
  fileSize: FILE_CONSTRAINTS.MAX_SIZE,
  files: FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT,
};

export const uploadDisk = multer({
  storage: diskStorage,
  fileFilter,
  limits,
});

export const uploadMemory = multer({
  storage: memoryStorage,
  fileFilter,
  limits,
});

export const uploadSingle = (fieldName: string) => uploadDisk.single(fieldName);
export const uploadArray = (
  fieldName: string,
  maxCount: number = FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT
) => uploadDisk.array(fieldName, maxCount);
export const uploadFields = (fields: multer.Field[]) => uploadDisk.fields(fields);

export const uploadMemoryArray = (
  fieldName: string,
  maxCount: number = FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT
) => uploadMemory.array(fieldName, maxCount);

export function handleMulterError(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        errorResponse.fileTooLarge(res);
        return;
      case 'LIMIT_FILE_COUNT':
        errorResponse.badRequest(
          res,
          'VALIDATION_FAILED',
          `Máximo ${FILE_CONSTRAINTS.MAX_FILES_PER_OBJECT} ficheiros por obxeto`
        );
        return;
      case 'LIMIT_UNEXPECTED_FILE':
        errorResponse.badRequest(res, 'VALIDATION_FAILED', 'Campo de ficheiro inesperado');
        return;
      default:
        errorResponse.internal(res, 'FILE_UPLOAD_ERROR', 'Erro ao procesar o ficheiro');
        return;
    }
  }

  if (err.message === 'INVALID_FILE_TYPE') {
    errorResponse.invalidFileType(res);
    return;
  }

  next(err);
}
