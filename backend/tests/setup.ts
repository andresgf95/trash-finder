import { config } from 'dotenv';
import { resolve } from 'path';
import { loadEnv } from '@config/env';

config({ path: resolve(__dirname, '../.env.test') });

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-for-testing-only-32chars';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing-only-32chars';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.ENABLE_RATE_LIMIT_TEST = 'true';

loadEnv();

beforeAll(async () => {
});

afterAll(async () => {
});

global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // error: jest.fn()  // Keep error for debugging
};