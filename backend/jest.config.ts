import type { Config } from 'jest';

const config: Config = {
  projects: [
    '<rootDir>/tests/unit/jest.config.ts',
    '<rootDir>/tests/integration/jest.config.ts'
  ]
};

export default config;