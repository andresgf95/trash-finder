import rateLimit from 'express-rate-limit';
import { getEnv } from '@config/env';
import { errorResponse } from '@utils/apiResponse';
import { ERROR_CODES } from '@utils/constants';

const env = getEnv();

const isTestEnv = env.NODE_ENV === 'test';

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: undefined,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    errorResponse.rateLimited(res, 'RATE_LIMIT_EXCEEDED');
  },
  skip: () => isTestEnv && !process.env.ENABLE_RATE_LIMIT_TEST,
});

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.RATE_LIMIT_LOGIN_MAX_REQUESTS,
  message: undefined,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    errorResponse.rateLimited(res, 'RATE_LIMIT_EXCEEDED');
  },
  skip: () => isTestEnv && !process.env.ENABLE_RATE_LIMIT_TEST,
});

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: undefined,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    errorResponse.rateLimited(res, 'RATE_LIMIT_EXCEEDED');
  },
  skip: () => isTestEnv && !process.env.ENABLE_RATE_LIMIT_TEST,
});

export const refreshTokenRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: undefined,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    errorResponse.rateLimited(res, 'RATE_LIMIT_EXCEEDED');
  },
  skip: () => isTestEnv && !process.env.ENABLE_RATE_LIMIT_TEST,
});

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  keyGenerator?: (req: any) => string;
}): ReturnType<typeof rateLimit> {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    keyGenerator: options.keyGenerator || (req => req.ip ?? ''),
    message: undefined,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      errorResponse.rateLimited(res, 'RATE_LIMIT_EXCEEDED');
    },
    skip: () => isTestEnv && !process.env.ENABLE_RATE_LIMIT_TEST,
  });
}
