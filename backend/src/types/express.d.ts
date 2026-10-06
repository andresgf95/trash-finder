import { Request } from 'express';
import { JwtPayload } from '@utils/jwt';
import { File } from 'multer';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      file?: File;
      files?: File[] | { [fieldname: string]: File[] };
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
  file?: File;
  files?: File[] | { [fieldname: string]: File[] };
}