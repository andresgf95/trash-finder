import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { ValidationError as SequelizeValidationError } from 'sequelize';
import { createResponse, errorResponse } from '@utils/apiResponse';
import { getEnv } from '@config/env';
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  isAppError,
} from '@errors';

const env = getEnv();

export {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  isAppError,
};

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const error = err as Error;
  console.error(
    JSON.stringify({
      level: 'error',
      requestId: res.locals.requestId,
      method: req.method,
      path: req.path,
      name: error.name,
      message: error.message,
    })
  );
  if (env.NODE_ENV === 'development') {
    console.error(error.stack);
  }

  if (error instanceof ZodError) {
    const details = error.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message,
      code: e.code,
    }));
    errorResponse.badRequest(res, 'VALIDATION_FAILED', undefined, details);
    return;
  }

  if (error instanceof SequelizeValidationError) {
    const details = error.errors.map(e => ({
      field: e.path,
      message: e.message,
      type: e.type,
    }));
    errorResponse.badRequest(res, 'VALIDATION_FAILED', undefined, details);
    return;
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    errorResponse.badRequest(res, 'VALIDATION_FAILED', 'Referencia a recurso inexistente');
    return;
  }

  if (error.name === 'JsonWebTokenError') {
    errorResponse.tokenInvalid(res);
    return;
  }

  if (error.name === 'TokenExpiredError') {
    errorResponse.tokenExpired(res);
    return;
  }

  if (isAppError(err)) {
    const appError = err;
    createResponse(res, appError.statusCode, {
      success: false,
      customMessage: appError.message,
      errorCode: appError.code,
      errorDetails: appError.details,
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400 &&
    'body' in error
  ) {
    errorResponse.badRequest(res, 'VALIDATION_FAILED', 'JSON inválido no corpo da petición');
    return;
  }

  if (error.message.includes('CORS')) {
    errorResponse.forbidden(res, 'FORBIDDEN', error.message);
    return;
  }

  errorResponse.internal(
    res,
    'INTERNAL_ERROR',
    'Erro interno do servidor',
    env.NODE_ENV === 'development' ? error.message : undefined
  );
}

export function notFoundHandler(req: Request, res: Response): void {
  errorResponse.notFound(res, 'NOT_FOUND', `Ruta ${req.method} ${req.path} non atopada`);
}

type Handler = (...args: Parameters<RequestHandler>) => unknown;

export function asyncHandler(fn: Handler): RequestHandler {
  return (req, res, next): void => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };
}
