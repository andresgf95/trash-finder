import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, File, Object, Location, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Files API', () => {
  let app: ReturnType<typeof createApp>;
  let user1: any;
  let user2: any;
  let accessToken1: string;
  let accessToken2: string;
  let refreshToken1: string;
  let object: any;
  let file: any;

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
    await Location.destroy({ where: {}, force: true });
    await Object.destroy({ where: {}, force: true });
    await RefreshToken.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });

    const passwordHash = await hashPassword('Test123!@#');

    user1 = await User.create({
      userName: 'user1',
      email: 'user1@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0
    });

    user2 = await User.create({
      userName: 'user2',
      email: 'user2@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0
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

    object = await Object.create({
      title: 'Test Object',
      description: 'Test Description',
      userId: user1.id
    });

    await Location.create({
      objectId: object.id,
      description: 'Test Location',
      latitude: 42.8792,
      longitude: -8.5448
    });

    file = await File.create({
      objectId: object.id,
      filename: 'test.jpg',
      originalName: 'test.jpg',
      mimeType: 'image/jpeg',
      size: 1000,
      path: '/uploads/test.jpg'
    });

    // Create actual file on disk for testing
    const uploadDir = path.resolve(env.UPLOAD_DIR);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    await fs.promises.writeFile(path.join(uploadDir, file.filename), 'fake-image-data');
  });

  const createTestImage = () => Buffer.from('fake-image-data', 'utf-8');

  describe('GET /api/v1/files/:id', () => {
    it('should serve file successfully', async () => {
      const response = await request(app)
        .get(`/api/v1/files/${file.id}`)
        .expect(200);

      expect(response.headers['content-type']).toBe('image/jpeg');
    });

    it('should work without authentication', async () => {
      const response = await request(app)
        .get(`/api/v1/files/${file.id}`)
        .expect(200);

      expect(response.headers['content-type']).toBe('image/jpeg');
    });

    it('should return 404 for non-existent file', async () => {
      const response = await request(app)
        .get('/api/v1/files/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 404 when the storage object is missing', async () => {
      await file.update({ path: '/uploads/missing.jpg' });

      const response = await request(app)
        .get(`/api/v1/files/${file.id}`)
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('DELETE /api/v1/files/:id', () => {
    let objectFile: any;

    beforeEach(async () => {
      objectFile = await File.create({
        objectId: object.id,
        filename: 'to-delete.jpg',
        originalName: 'to-delete.jpg',
        mimeType: 'image/jpeg',
        size: 1000,
        path: '/uploads/to-delete.jpg'
      });
    });

    it('should delete file by owner', async () => {
      const response = await request(app)
        .delete(`/api/v1/files/${objectFile.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(204);

      const deletedFile = await File.findByPk(objectFile.id, { paranoid: false });
      expect(deletedFile).not.toBeNull();
      expect(deletedFile!.deletedAt).not.toBeNull();
    });

    it('should fail when non-owner tries to delete', async () => {
      const response = await request(app)
        .delete(`/api/v1/files/${objectFile.id}`)
        .set('Authorization', `Bearer ${accessToken2}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHORIZATION_ERROR');
    });

    it('should fail with invalid id', async () => {
      const response = await request(app)
        .delete('/api/v1/files/invalid')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/api/v1/files/${objectFile.id}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should return 404 for non-existent file', async () => {
      const response = await request(app)
        .delete('/api/v1/files/99999')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });
});