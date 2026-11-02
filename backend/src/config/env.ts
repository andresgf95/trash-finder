import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    API_PREFIX: z.string().default('/api/v1'),
    TRUST_PROXY: z.coerce.boolean().default(false),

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
    MAX_FILE_SIZE: z.coerce.number().default(10485760),
    MAX_FILES_PER_OBJECT: z.coerce.number().default(5),
    ALLOWED_MIME_TYPES: z.string().default('image/jpeg,image/png,image/webp,image/gif'),

    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
    CORS_ALLOWED_ORIGINS: z.string().optional(),

    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('debug'),
  })
  .superRefine((config, ctx) => {
    if (config.NODE_ENV !== 'production') return;

    if (config.DB_DIALECT !== 'postgres') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DB_DIALECT'],
        message: 'Production requires DB_DIALECT=postgres',
      });
    }

    if (config.FRONTEND_URL.startsWith('http://localhost')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['FRONTEND_URL'],
        message: 'Production FRONTEND_URL must not point to localhost',
      });
    }

    if (!config.CORS_ALLOWED_ORIGINS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['CORS_ALLOWED_ORIGINS'],
        message: 'Production requires CORS_ALLOWED_ORIGINS',
      });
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
