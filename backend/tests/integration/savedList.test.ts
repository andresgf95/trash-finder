import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, Object, Location, File, SavedList, SavedListObject, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('SavedList API', () => {
  let app: ReturnType<typeof createApp>;
  let user1: any;
  let user2: any;
  let accessToken1: string;
  let accessToken2: string;
  let refreshToken1: string;
  let object: any;

  beforeAll(async () => {
    await connectDatabase();
    await syncDatabase(true);
    app = createApp();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    await SavedListObject.destroy({ where: {}, force: true });
    await File.destroy({ where: {}, force: true });
    await Location.destroy({ where: {}, force: true });
    await Object.destroy({ where: {}, force: true });
    await SavedList.destroy({ where: {}, force: true });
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

    await SavedList.create({ userId: user1.id });
    await SavedList.create({ userId: user2.id });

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
      title: 'Obxeto de user2',
      description: 'Descrición do obxeto',
      userId: user2.id
    });

    await Location.create({
      objectId: object.id,
      description: 'Localización test',
      latitude: 42.8792,
      longitude: -8.5448
    });

    await File.create({
      objectId: object.id,
      filename: 'test.jpg',
      originalName: 'test.jpg',
      mimeType: 'image/jpeg',
      size: 1000,
      path: '/uploads/test.jpg'
    });
  });

  describe('GET /api/v1/savedList', () => {
    it('should return empty list initially', async () => {
      const response = await request(app)
        .get('/api/v1/savedList')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Lista de gardados obtenida');
      expect(response.body.data.objects).toHaveLength(0);
    });

    it('should return saved objects with details', async () => {
      const savedList = await SavedList.findOne({ where: { userId: user1.id } });
      await SavedListObject.create({
        savedListId: savedList!.id,
        objectId: object.id
      });

      const response = await request(app)
        .get('/api/v1/savedList')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(1);
      expect(response.body.data.objects[0].id).toBe(object.id);
      expect(response.body.data.objects[0].title).toBe('Obxeto de user2');
      expect(response.body.data.objects[0].author.userName).toBe('user2');
      expect(response.body.data.objects[0]).toHaveProperty('location');
      expect(response.body.data.objects[0]).toHaveProperty('files');
      expect(response.body.data.objects[0]).toHaveProperty('savedAt');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/savedList')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('POST /api/v1/savedList/:objectId', () => {
    it('should add object to saved list', async () => {
      const response = await request(app)
        .post(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Obxeto gardado na túa lista');
      expect(response.body.data.object.id).toBe(object.id);
    });

    it('should increment karma of object author by 5', async () => {
      const initialKarma = (await User.findByPk(user2.id))!.karma;

      await request(app)
        .post(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(201);

      const updatedUser = await User.findByPk(user2.id);
      expect(updatedUser!.karma).toBe(initialKarma + 5);
    });

    it('should fail when saving own object', async () => {
      const ownObject = await Object.create({
        title: 'Meu obxeto',
        description: 'Desc',
        userId: user1.id
      });

      const response = await request(app)
        .post(`/api/v1/savedList/${ownObject.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail when object already saved', async () => {
      await request(app)
        .post(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(201);

      const response = await request(app)
        .post(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should fail with non-existent object', async () => {
      const response = await request(app)
        .post('/api/v1/savedList/99999')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should fail with invalid object id', async () => {
      const response = await request(app)
        .post('/api/v1/savedList/invalid')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post(`/api/v1/savedList/${object.id}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('DELETE /api/v1/savedList/:objectId', () => {
    beforeEach(async () => {
      const savedList = await SavedList.findOne({ where: { userId: user1.id } });
      await SavedListObject.create({
        savedListId: savedList!.id,
        objectId: object.id
      });
    });

    it('should remove object from saved list', async () => {
      const response = await request(app)
        .delete(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(204);

      const saved = await SavedListObject.findOne({
        where: { objectId: object.id }
      });
      expect(saved).toBeNull();
    });

    it('should fail when object not in saved list', async () => {
      await request(app)
        .delete(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(204);

      const response = await request(app)
        .delete(`/api/v1/savedList/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should fail with non-existent object', async () => {
      const response = await request(app)
        .delete('/api/v1/savedList/99999')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should fail with invalid object id', async () => {
      const response = await request(app)
        .delete('/api/v1/savedList/invalid')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/api/v1/savedList/${object.id}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('GET /api/v1/savedList/check/:objectId', () => {
    it('should return false when not saved', async () => {
      const response = await request(app)
        .get(`/api/v1/savedList/check/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isSaved).toBe(false);
    });

    it('should return true when saved', async () => {
      const savedList = await SavedList.findOne({ where: { userId: user1.id } });
      await SavedListObject.create({
        savedListId: savedList!.id,
        objectId: object.id
      });

      const response = await request(app)
        .get(`/api/v1/savedList/check/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isSaved).toBe(true);
    });
  });
});