import type { Config } from 'jest';

process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_LOGIN_MAX_REQUESTS = '5';

const config: Config = {
  testTimeout: 10000,
  verbose: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/server.ts',
    '!src/utils/*-entry.ts',
    '!src/migrations/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
  projects: [
    '<rootDir>/tests/unit/jest.config.ts',
    '<rootDir>/tests/integration/jest.config.ts'
  ]
};

export default config;