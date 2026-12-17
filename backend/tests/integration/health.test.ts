import request from 'supertest';
import { createApp } from '@app';
import { getEnv } from '@config/env';
import { getSequelize } from '@config/database';
import { fileService } from '@services/fileService';

const env = getEnv();

describe('Health Check', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    app = createApp();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('GET /api/v1/health should return 200', async () => {
    const response = await request(app).get(`${env.API_PREFIX}/health`).expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });

  it('GET /api/v1/ready should return 200 when the database is reachable', async () => {
    const response = await request(app).get(`${env.API_PREFIX}/ready`).expect(200);

    expect(response.body).toHaveProperty('status', 'ready');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body.checks).toEqual({ database: true, storage: true });
  });

  it('GET /api/v1/ready should return 503 when storage is unavailable', async () => {
    jest
      .spyOn(fileService, 'checkAvailability')
      .mockRejectedValueOnce(new Error('storage unavailable'));

    const response = await request(app).get(`${env.API_PREFIX}/ready`).expect(503);

    expect(response.body).toMatchObject({
      status: 'unready',
      checks: { database: true, storage: false },
    });
    expect(JSON.stringify(response.body)).not.toContain('storage unavailable');
  });

  it('GET /api/v1/ready should return 503 when the database is unavailable', async () => {
    jest
      .spyOn(getSequelize(), 'authenticate')
      .mockRejectedValueOnce(new Error('database unavailable'));

    const response = await request(app).get(`${env.API_PREFIX}/ready`).expect(503);

    expect(response.body).toMatchObject({
      status: 'unready',
      checks: { database: false, storage: true },
    });
    expect(JSON.stringify(response.body)).not.toContain('database unavailable');
  });
});

describe('Rate Limiting', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    app = createApp();
  });

  it('should allow requests under limit', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app).get(`${env.API_PREFIX}/health`).expect(200);
    }
  });
});
