import 'dotenv/config';
import { z } from 'zod';

function isHttpOrigin(value: string, requireHttps = false): boolean {
  try {
    const url = new URL(value);
    return (
      url.origin === value &&
      (requireHttps ? url.protocol === 'https:' : ['http:', 'https:'].includes(url.protocol))
    );
  } catch {
    return false;
  }
}

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    API_PREFIX: z.string().default('/api/v1'),
    TRUST_PROXY: z
      .enum(['true', 'false'])
      .default('false')
      .transform(value => value === 'true'),

    DB_DIALECT: z.enum(['sqlite', 'postgres']).default('sqlite'),
    DB_STORAGE: z.string().default('./DataBase.sqlite'),
    DB_HOST: z.string().optional(),
    DB_PORT: z.coerce.number().optional(),
    DB_NAME: z.string().optional(),
    DB_USER: z.string().optional(),
    DB_PASSWORD: z.string().optional(),
    DB_URL: z.string().optional(),
    DB_SSL_CA: z.string().optional(),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRY: z.string().default('15m'),
    JWT_REFRESH_EXPIRY: z.string().default('7d'),

    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
    RATE_LIMIT_LOGIN_MAX_REQUESTS: z.coerce.number().default(5),

    UPLOAD_DIR: z.string().default('./storage/uploads'),
    FILE_STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    S3_ENDPOINT: z.string().url().optional(),
    S3_REGION: z.string().default('auto'),
    S3_BUCKET: z.string().optional(),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    MAX_FILE_SIZE: z.coerce.number().default(10485760),
    MAX_FILES_PER_OBJECT: z.coerce.number().default(5),
    ALLOWED_MIME_TYPES: z.string().default('image/jpeg,image/png,image/webp,image/gif'),

    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
    CORS_ALLOWED_ORIGINS: z.string().optional(),

    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('debug'),
  })
  .superRefine((config, ctx) => {
    if (config.FILE_STORAGE_DRIVER === 's3') {
      if (!config.S3_BUCKET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['S3_BUCKET'],
          message: 'FILE_STORAGE_DRIVER=s3 requires S3_BUCKET',
        });
      }
      if (Boolean(config.S3_ACCESS_KEY_ID) !== Boolean(config.S3_SECRET_ACCESS_KEY)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['S3_ACCESS_KEY_ID'],
          message: 'S3 access key and secret must be supplied together',
        });
      }
    }

    if (config.CORS_ALLOWED_ORIGINS) {
      const origins = config.CORS_ALLOWED_ORIGINS.split(',').map(origin => origin.trim());
      if (origins.some(origin => !isHttpOrigin(origin))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CORS_ALLOWED_ORIGINS'],
          message: 'CORS origins must be exact HTTP(S) origins without paths',
        });
      }
    }

    if (config.NODE_ENV !== 'production') return;

    if (config.DB_DIALECT !== 'postgres') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DB_DIALECT'],
        message: 'Production requires DB_DIALECT=postgres',
      });
    }

    if (config.FILE_STORAGE_DRIVER !== 's3') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['FILE_STORAGE_DRIVER'],
        message: 'Production requires durable S3-compatible file storage',
      });
    }

    if (config.S3_ENDPOINT && !config.S3_ENDPOINT.startsWith('https://')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['S3_ENDPOINT'],
        message: 'Production S3_ENDPOINT must use HTTPS',
      });
    }

    if (!isHttpOrigin(config.FRONTEND_URL, true)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['FRONTEND_URL'],
        message: 'Production FRONTEND_URL must be an HTTPS origin without a path',
      });
    }

    if (!config.CORS_ALLOWED_ORIGINS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['CORS_ALLOWED_ORIGINS'],
        message: 'Production requires CORS_ALLOWED_ORIGINS',
      });
    } else {
      const origins = config.CORS_ALLOWED_ORIGINS.split(',').map(origin => origin.trim());
      if (origins.some(origin => !isHttpOrigin(origin, true))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CORS_ALLOWED_ORIGINS'],
          message: 'Production CORS origins must be exact HTTPS origins without paths',
        });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

let env: Env;

export function loadEnv(): Env {
  if (env) return env;

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Invalid environment variables:');
    console.error(result.error.flatten().fieldErrors);
    process.exit(1);
  }

  env = result.data;
  return env;
}

export function getEnv(): Env {
  if (!env) {
    return loadEnv();
  }
  return env;
}
