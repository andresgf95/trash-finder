import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['.'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: [
    '../../src/**/*.ts',
    '!../../src/server.ts',
    '!../../src/app.ts',
    '!../../src/**/*.d.ts'
  ],
  coverageDirectory: '../../coverage/integration',
  moduleNameMapper: {
    '^@app$': '<rootDir>/../../src/app',
    '^@/(.*)$': '<rootDir>/../../src/$1',
    '^@config/(.*)$': '<rootDir>/../../src/config/$1',
    '^@models$': '<rootDir>/../../src/models',
    '^@models/(.*)$': '<rootDir>/../../src/models/$1',
    '^@repositories/(.*)$': '<rootDir>/../../src/repositories/$1',
    '^@services/(.*)$': '<rootDir>/../../src/services/$1',
    '^@controllers/(.*)$': '<rootDir>/../../src/controllers/$1',
    '^@routes$': '<rootDir>/../../src/routes',
    '^@routes/(.*)$': '<rootDir>/../../src/routes/$1',
    '^@middlewares/(.*)$': '<rootDir>/../../src/middlewares/$1',
    '^@utils/(.*)$': '<rootDir>/../../src/utils/$1',
    '^@tasks/(.*)$': '<rootDir>/../../src/tasks/$1',
    '^@validations/(.*)$': '<rootDir>/../../src/validations/$1',
    '^@errors$': '<rootDir>/../../src/errors',
    '^@errors/(.*)$': '<rootDir>/../../src/errors/$1'
  },
  setupFilesAfterEnv: ['../../tests/setup.ts'],
  testTimeout: 10000,
  verbose: true
};

export default config;