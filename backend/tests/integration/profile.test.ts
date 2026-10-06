import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, UserProfile, File, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('User Profile API', () => {
  let app: ReturnType<typeof createApp>;
  let user1: any;
  let user2: any;
  let accessToken1: string;
  let accessToken2: string;
  let refreshToken1: string;
  let profileImage: any;

  beforeAll(async () => {
    await connectDatabase();
    await syncDatabase(true);
    app = createApp();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    await File.destroy({ where: {}, force: true });
    await UserProfile.destroy({ where: {}, force: true });
    await RefreshToken.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });

    const passwordHash = await hashPassword('Test123!@#');

    user1 = await User.create({
      userName: 'user1',
      email: 'user1@example.com',
      passwordHash,
      karma: 10,
      tokenVersion: 0
    });

    user2 = await User.create({
      userName: 'user2',
      email: 'user2@example.com',
      passwordHash,
      karma: 5,
      tokenVersion: 0
    });

    await UserProfile.create({
      userId: user1.id,
      theme: 'light',
      customization: { notifications: true }
    });

    await UserProfile.create({
      userId: user2.id,
      theme: 'dark',
      customization: { notifications: false }
    });

    accessToken1 = signAccessToken({ userId: user1.id, username: user1.userName });
    accessToken2 = signAccessToken({ userId: user2.id, username: user2.userName });
    refreshToken1 = signRefreshToken({ userId: user1.id, tokenVersion: 0 });

    await RefreshToken.create({
      userId: user1.id,
      tokenHash: hashToken(refreshToken1),
      userAgent: 'test-agent',
      ipAddress: '127.0.0.1',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    profileImage = await File.create({
      filename: 'profile.jpg',
      originalName: 'profile.jpg',
      mimeType: 'image/jpeg',
      size: 1000,
      path: '/uploads/profile.jpg'
    });
  });

  describe('GET /api/v1/users/me', () => {
    it('should return current user profile', async () => {
      const response = await request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inicio de sesión correcto');
      expect(response.body.data.user.id).toBe(user1.id);
      expect(response.body.data.user.userName).toBe('user1');
      expect(response.body.data.user.email).toBe('user1@example.com');
      expect(response.body.data.user.karma).toBe(10);
      expect(response.body.data.user.profile).toBeDefined();
      expect(response.body.data.user.profile.theme).toBe('light');
      expect(response.body.data.user.profile.customization.notifications).toBe(true);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/users/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('PUT /api/v1/users/me', () => {
    it('should update username', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ userName: 'newusername' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Perfil actualizado correctamente');
      expect(response.body.data.user.userName).toBe('newusername');
    });

    it('should update email', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ email: 'new@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('new@example.com');
    });

    it('should fail with duplicate username', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ userName: 'user2' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should fail with duplicate email', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ email: 'user2@example.com' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should change password with correct current password', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({
          currentPassword: 'Test123!@#',
          newPassword: 'NewPass123!@#'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should fail with wrong current password', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({
          currentPassword: 'WrongPass123!@#',
          newPassword: 'NewPass123!@#'
        })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHORIZATION_ERROR');
    });

    it('should fail with weak new password', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({
          currentPassword: 'Test123!@#',
          newPassword: 'weak'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .put('/api/v1/users/me')
        .send({ userName: 'newname' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('GET /api/v1/users/profile', () => {
    it('should return profile settings', async () => {
      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      process.stdout.write('Profile response: ' + JSON.stringify(response.body, null, 2) + '\n');
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inicio de sesión correcto');
      expect(response.body.data.profile.theme).toBe('light');
      expect(response.body.data.profile.customization.notifications).toBe(true);
    });
  });

  describe('PUT /api/v1/users/profile', () => {
    it('should update theme to dark', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ theme: 'dark' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Perfil actualizado correctamente');
      expect(response.body.data.profile.theme).toBe('dark');
    });

    it('should update customization', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ customization: { notifications: false, language: 'es' } })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.profile.customization.notifications).toBe(false);
      expect(response.body.data.profile.customization.language).toBe('es');
    });

    it('should update profile image', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ profileImageId: profileImage.id })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.profile.profileImage.id).toBe(profileImage.id);
    });

    it('should remove profile image', async () => {
      await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ profileImageId: profileImage.id })
        .expect(200);

      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ profileImageId: null })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.profile.profileImage).toBeNull();
    });

    it('should fail with invalid profile image id', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ profileImageId: 99999 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with invalid theme', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ theme: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .send({ theme: 'dark' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });
});