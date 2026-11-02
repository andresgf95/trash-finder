import request from 'supertest';
import { createApp } from '@app';
import { getEnv } from '@config/env';

const env = getEnv();

describe('Health Check', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    app = createApp();
  });

  it('GET /api/v1/health should return 200', async () => {
    const response = await request(app)
      .get(`${env.API_PREFIX}/health`)
      .expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });

  it('GET /api/v1/ready should return 200 when the database is reachable', async () => {
    const response = await request(app)
      .get(`${env.API_PREFIX}/ready`)
      .expect(200);

    expect(response.body).toHaveProperty('status', 'ready');
    expect(response.body).toHaveProperty('timestamp');
  });
});

describe('Rate Limiting', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    app = createApp();
  });

  it('should allow requests under limit', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app)
        .get(`${env.API_PREFIX}/health`)
        .expect(200);
    }
  });
});