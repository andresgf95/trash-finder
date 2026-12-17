import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { ZodError } from 'zod';
import { errorResponse } from '@utils/apiResponse';

export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void schema
      .parseAsync({ body: req.body, query: req.query, params: req.params })
      .then(value => {
        const parsed = value as {
          body?: Request['body'];
          query?: Request['query'];
          params?: Request['params'];
        };
        if (parsed.body !== undefined) req.body = parsed.body;
        if (parsed.query !== undefined) req.query = parsed.query;
        if (parsed.params !== undefined) req.params = parsed.params;
        next();
      })
      .catch(error => handleValidationError(error, res, next));
  };
}

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void schema
      .parseAsync(req.body)
      .then(value => {
        req.body = value;
        next();
      })
      .catch(error => handleValidationError(error, res, next));
  };
}

export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void schema
      .parseAsync(req.query)
      .then(value => {
        req.query = value as Request['query'];
        next();
      })
      .catch(error => handleValidationError(error, res, next));
  };
}

export function validateParams(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void schema
      .parseAsync(req.params)
      .then(value => {
        req.params = value as Request['params'];
        next();
      })
      .catch(error => handleValidationError(error, res, next));
  };
}

function handleValidationError(error: unknown, res: Response, next: NextFunction): void {
  if (error instanceof ZodError) {
    const details = error.issues.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }));

    errorResponse.badRequest(res, 'VALIDATION_FAILED', undefined, details);
    return;
  }
  next(error);
}
