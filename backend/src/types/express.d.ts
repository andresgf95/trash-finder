import type { Request } from 'express';
import type { JwtPayload } from '@utils/jwt';
import type { File } from 'multer';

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
