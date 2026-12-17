import { envSchema } from '@config/env';

const requiredSecrets = {
  JWT_ACCESS_SECRET: 'test-access-secret-key-for-testing-only-32chars',
  JWT_REFRESH_SECRET: 'test-refresh-secret-key-for-testing-only-32chars',
};

const productionConfig = {
  ...requiredSecrets,
  NODE_ENV: 'production',
  DB_DIALECT: 'postgres',
  FILE_STORAGE_DRIVER: 's3',
  S3_BUCKET: 'halla-uploads',
  DB_URL: 'postgres://halla:secret@db.example.com:5432/halla',
  FRONTEND_URL: 'https://app.example.com',
  CORS_ALLOWED_ORIGINS: 'https://app.example.com,https://admin.example.com',
};

describe('environment configuration', () => {
  it('parses TRUST_PROXY=false as false', () => {
    const config = envSchema.parse({ ...requiredSecrets, TRUST_PROXY: 'false' });

    expect(config.TRUST_PROXY).toBe(false);
  });

  it('parses TRUST_PROXY=true as true', () => {
    const config = envSchema.parse({ ...requiredSecrets, TRUST_PROXY: 'true' });

    expect(config.TRUST_PROXY).toBe(true);
  });

  it('rejects unsupported TRUST_PROXY values', () => {
    expect(() => envSchema.parse({ ...requiredSecrets, TRUST_PROXY: 'yes' })).toThrow();
  });

  it('requires a bucket when S3 storage is enabled', () => {
    expect(() =>
      envSchema.parse({ ...requiredSecrets, FILE_STORAGE_DRIVER: 's3' })
    ).toThrow();
  });

  it('accepts a configured S3-compatible storage driver', () => {
    const config = envSchema.parse({
      ...requiredSecrets,
      FILE_STORAGE_DRIVER: 's3',
      S3_ENDPOINT: 'https://storage.example.com',
      S3_BUCKET: 'halla-uploads',
      S3_ACCESS_KEY_ID: 'test-access-key',
      S3_SECRET_ACCESS_KEY: 'test-secret-key',
    });

    expect(config.FILE_STORAGE_DRIVER).toBe('s3');
  });

  it('allows workload identity credentials for S3', () => {
    const config = envSchema.parse({
      ...requiredSecrets,
      FILE_STORAGE_DRIVER: 's3',
      S3_BUCKET: 'halla-uploads',
    });

    expect(config.S3_ACCESS_KEY_ID).toBeUndefined();
    expect(config.S3_SECRET_ACCESS_KEY).toBeUndefined();
  });

  it('requires S3 access key and secret to be supplied together', () => {
    expect(() =>
      envSchema.parse({
        ...requiredSecrets,
        FILE_STORAGE_DRIVER: 's3',
        S3_BUCKET: 'halla-uploads',
        S3_ACCESS_KEY_ID: 'test-access-key',
      })
    ).toThrow();
  });

  it('rejects non-origin values in a configured CORS allowlist', () => {
    expect(() =>
      envSchema.parse({
        ...requiredSecrets,
        CORS_ALLOWED_ORIGINS: 'https://app.example.com/dashboard',
      })
    ).toThrow();
  });

  it('accepts exact HTTPS frontend origins in production', () => {
    const config = envSchema.parse(productionConfig);

    expect(config.CORS_ALLOWED_ORIGINS).toBe('https://app.example.com,https://admin.example.com');
  });

  it('rejects local ephemeral storage in production', () => {
    expect(() =>
      envSchema.parse({
        ...productionConfig,
        FILE_STORAGE_DRIVER: 'local',
      })
    ).toThrow();
  });

  it('requires HTTPS for a custom S3 endpoint in production', () => {
    expect(() =>
      envSchema.parse({
        ...productionConfig,
        S3_ENDPOINT: 'http://storage.example.com',
      })
    ).toThrow();
  });

  it.each([
    ['wildcard origins', '*'],
    ['paths', 'https://app.example.com/dashboard'],
    ['trailing slashes', 'https://app.example.com/'],
    ['non-HTTPS origins', 'http://app.example.com'],
    ['empty entries', 'https://app.example.com,'],
  ])('rejects production CORS configuration with %s', (_description, origins) => {
    expect(() =>
      envSchema.parse({ ...productionConfig, CORS_ALLOWED_ORIGINS: origins })
    ).toThrow();
  });

  it('requires a canonical HTTPS origin for FRONTEND_URL in production', () => {
    expect(() =>
      envSchema.parse({ ...productionConfig, FRONTEND_URL: 'https://app.example.com/path' })
    ).toThrow();
  });
});
