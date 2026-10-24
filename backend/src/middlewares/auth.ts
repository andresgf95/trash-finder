import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { AccessTokenPayload } from '@utils/jwt';
import { verifyAccessToken } from '@utils/jwt';
import { errorResponse } from '@utils/apiResponse';
import { HTTP_STATUS, ERROR_CODES } from '@utils/constants';
import { User } from '@models';

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

export function roleMiddleware(...roles: Array<'moderator' | 'admin'>) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      errorResponse.unauthorized(res, 'UNAUTHORIZED');
      return;
    }
    const user = await User.findByPk(req.user.userId, { attributes: ['role'] });
    if (!user || !roles.includes(user.role as 'moderator' | 'admin')) {
      errorResponse.forbidden(res, 'FORBIDDEN');
      return;
    }
    next();
  };
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    errorResponse.unauthorized(res, 'UNAUTHORIZED');
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      errorResponse.tokenExpired(res);
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      errorResponse.unauthorized(res, 'UNAUTHORIZED', 'Token inválido ou expirado');
      return;
    }
    errorResponse.internal(res, 'INTERNAL_ERROR', 'Erro ao verificar token');
  }
}

export function optionalAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
  } catch {
    // Ignore invalid tokens for optional auth
  }

  next();
}
