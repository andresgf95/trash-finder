import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Authentication API', () => {
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    await connectDatabase();
    await syncDatabase(true);
    app = createApp();
    app.set('trust proxy', 1);
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    await RefreshToken.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser',
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Usuario rexistrado correctamente');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.userName).toBe('testuser');
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
    });

    it('should fail with duplicate username', async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser',
          email: 'test1@example.com',
          password: 'Test123!@#'
        })
        .expect(201);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser',
          email: 'test2@example.com',
          password: 'Test123!@#'
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should fail with duplicate email', async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser1',
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(201);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser2',
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should fail with weak password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser',
          email: 'test@example.com',
          password: 'weak'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with invalid email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'testuser',
          email: 'invalid-email',
          password: 'Test123!@#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with short username', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'ab',
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with special characters in username', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          userName: 'test@user',
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      const passwordHash = await hashPassword('Test123!@#');
      await User.create({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash,
        karma: 0,
        tokenVersion: 0
      });
    });

    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'Test123!@#'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inicio de sesión correcto');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.userName).toBe('testuser');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
    });

    it('should fail with wrong password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword123!@#'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test123!@#'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with missing email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          password: 'Test123!@#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with missing password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should apply rate limiting on login endpoint', async () => {
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', '203.0.113.42')
          .send({
            email: 'test@example.com',
            password: 'WrongPassword123!@#'
          });
      }

      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '203.0.113.42')
        .send({
          email: 'test@example.com',
          password: 'WrongPassword123!@#'
        })
        .expect(429);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    let refreshToken: string;
    let userId: number;

    beforeEach(async () => {
      const passwordHash = await hashPassword('Test123!@#');
      const user = await User.create({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash,
        karma: 0,
        tokenVersion: 0
      });
      userId = user.id;

      refreshToken = signRefreshToken({ userId, tokenVersion: 0 });

      await RefreshToken.create({
        userId,
        tokenHash: hashToken(refreshToken),
        userAgent: 'test-agent',
        ipAddress: '127.0.0.1',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });
    });

    it('should refresh tokens successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Token renovado correctamente');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
      expect(response.body.data.tokens.accessToken).not.toBeUndefined();
      expect(response.body.data.tokens.refreshToken).not.toBe(refreshToken);
    });

    it('should fail with invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with revoked refresh token', async () => {
      await RefreshToken.update(
        { revokedAt: new Date() },
        { where: { userId } }
      );

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with expired refresh token', async () => {
      await RefreshToken.update(
        { expiresAt: new Date(Date.now() - 1000) },
        { where: { userId } }
      );

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should fail when token version changed', async () => {
      await User.increment('tokenVersion', { by: 1, where: { id: userId } });

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with missing refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should apply rate limiting on refresh endpoint', async () => {
      for (let i = 0; i < 20; i++) {
        await request(app)
          .post('/api/v1/auth/refresh')
          .send({ refreshToken: 'invalid-token' });
      }

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(429);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    let accessToken: string;
    let refreshToken: string;
    let userId: number;

    beforeEach(async () => {
      const passwordHash = await hashPassword('Test123!@#');
      const user = await User.create({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash,
        karma: 0,
        tokenVersion: 0
      });
      userId = user.id;

      accessToken = signAccessToken({ userId, username: 'testuser' });
      refreshToken = signRefreshToken({ userId, tokenVersion: 0 });

      await RefreshToken.create({
        userId,
        tokenHash: hashToken(refreshToken),
        userAgent: 'test-agent',
        ipAddress: '127.0.0.1',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });
    });

    it('should logout successfully with refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Peche de sesión correcto');

      const storedToken = await RefreshToken.findOne({
        where: { tokenHash: hashToken(refreshToken) }
      });
      expect(storedToken?.revokedAt).not.toBeNull();
    });

    it('should logout successfully without refresh token (revoke all)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({})
        .expect(200);

      expect(response.body.success).toBe(true);

      const tokens = await RefreshToken.findAll({
        where: { userId, revokedAt: null }
      });
      expect(tokens.length).toBe(0);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .send({ refreshToken })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('POST /api/v1/auth/revoke-all', () => {
    let accessToken: string;
    let userId: number;

    beforeEach(async () => {
      const passwordHash = await hashPassword('Test123!@#');
      const user = await User.create({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash,
        karma: 0,
        tokenVersion: 0
      });
      userId = user.id;

      accessToken = signAccessToken({ userId, username: 'testuser' });

      const rt1 = signRefreshToken({ userId, tokenVersion: 0 });
      const rt2 = signRefreshToken({ userId, tokenVersion: 0 });

      await RefreshToken.bulkCreate([
        { userId, tokenHash: hashToken(rt1), userAgent: 'agent1', ipAddress: '127.0.0.1', expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
        { userId, tokenHash: hashToken(rt2), userAgent: 'agent2', ipAddress: '127.0.0.1', expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
      ]);
    });

    it('should revoke all user tokens', async () => {
      const response = await request(app)
        .post('/api/v1/auth/revoke-all')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Peche de sesión correcto');

      const tokens = await RefreshToken.findAll({
        where: { userId, revokedAt: null }
      });
      expect(tokens.length).toBe(0);

      const user = await User.findByPk(userId);
      expect(user?.tokenVersion).toBe(1);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/auth/revoke-all')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let accessToken: string;
    let userId: number;

    beforeEach(async () => {
      const passwordHash = await hashPassword('Test123!@#');
      const user = await User.create({
        userName: 'testuser',
        email: 'test@example.com',
        passwordHash,
        karma: 10,
        tokenVersion: 0
      });
      userId = user.id;

      accessToken = signAccessToken({ userId, username: 'testuser' });
    });

    it('should return current user profile', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inicio de sesión correcto');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.id).toBe(userId);
      expect(response.body.data.user.userName).toBe('testuser');
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data.user.karma).toBe(10);
      expect(response.body.data.user).toHaveProperty('profile');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });
});