import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, Object, File, Location, SavedList, SavedListObject, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Objects API', () => {
  let app: ReturnType<typeof createApp>;
  let user1: any;
  let user2: any;
  let accessToken1: string;
  let accessToken2: string;
  let refreshToken1: string;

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
  });

  const createTestImage = (type: 'jpeg' | 'png' = 'jpeg') =>
    type === 'png'
      ? Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      : Buffer.from([0xff, 0xd8, 0xff]);

  describe('POST /api/v1/objects', () => {
    it('should create an object with images successfully', async () => {
      const response = await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', 'Mesa de madeira')
        .field('description', 'Mesa antiga para restaurar')
        .field('type', 'giveaway')
        .field('location', JSON.stringify({
          description: 'Rúa do Franco, Santiago',
          latitude: 42.8792,
          longitude: -8.5448
        }))
        .attach('images', createTestImage(), 'test1.jpg')
        .attach('images', createTestImage('png'), 'test2.png')
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Obxeto creado correctamente');
      expect(response.body.data).toHaveProperty('object');
      expect(response.body.data.object).toHaveProperty('id');
      expect(response.body.data.object.title).toBe('Mesa de madeira');
      expect(response.body.data.object.description).toBe('Mesa antiga para restaurar');
      expect(response.body.data.object.type).toBe('giveaway');
      expect(response.body.data.object).toHaveProperty('location');
      expect(response.body.data.object.location.description).toBe('Rúa do Franco, Santiago');
      expect(response.body.data.object.files).toHaveLength(2);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/objects')
        .field('title', 'Mesa')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 1, longitude: 1 }))
        .attach('images', createTestImage(), 'test.jpg')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should fail without images', async () => {
      const response = await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', 'Mesa')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 1, longitude: 1 }))
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with too many images', async () => {
      const files = Array(6).fill(null).map((_, i) => createTestImage());

      const response = await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', 'Mesa')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 1, longitude: 1 }))
        .attach('images', files[0], 'test1.jpg')
        .attach('images', files[1], 'test2.jpg')
        .attach('images', files[2], 'test3.jpg')
        .attach('images', files[3], 'test4.jpg')
        .attach('images', files[4], 'test5.jpg')
        .attach('images', files[5], 'test6.jpg')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid title (too short)', async () => {
      const response = await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', '')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 1, longitude: 1 }))
        .attach('images', createTestImage(), 'test.jpg')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail with invalid location data', async () => {
      const response = await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', 'Mesa')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 200, longitude: 1 }))
        .attach('images', createTestImage(), 'test.jpg')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should increment user karma on object creation', async () => {
      await request(app)
        .post('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .field('title', 'Mesa')
        .field('description', 'Desc')
        .field('location', JSON.stringify({ description: 'A', latitude: 1, longitude: 1 }))
        .attach('images', createTestImage(), 'test.jpg')
        .expect(201);

      const updatedUser = await User.findByPk(user1.id);
      expect(updatedUser!.karma).toBe(1);
    });
  });

  describe('GET /api/v1/objects (feed)', () => {
    beforeEach(async () => {
      for (let i = 0; i < 5; i++) {
        await Object.create({
          title: `Obxeto ${i}`,
          description: `Descrición ${i}`,
          userId: user1.id
        });
      }
    });

    it('should return paginated feed with cursor', async () => {
      const response = await request(app)
        .get('/api/v1/objects?limit=3')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Lista de obxectos obtenida');
      expect(response.body.data.objects).toHaveLength(3);
      expect(response.body.data).toHaveProperty('nextCursor');
      expect(response.body.data).toHaveProperty('hasMore', true);
      expect(response.body.meta.pagination).toHaveProperty('nextCursor');
      expect(response.body.meta.pagination).toHaveProperty('hasMore', true);
    });

    it('should return next page using cursor', async () => {
      const firstPage = await request(app)
        .get('/api/v1/objects?limit=2')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(firstPage.body.data.objects).toHaveLength(2);
      expect(firstPage.body.data.hasMore).toBe(true);

      const cursor = firstPage.body.data.nextCursor;

      const secondPage = await request(app)
        .get(`/api/v1/objects?limit=2&cursor=${cursor}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(secondPage.body.data.objects).toHaveLength(2);
      expect(secondPage.body.data.objects[0].id).not.toBe(firstPage.body.data.objects[0].id);
      expect(secondPage.body.data.objects[0].id).not.toBe(firstPage.body.data.objects[1].id);
    });

    it('should return objects with author, location, and files', async () => {
      const object = await Object.create({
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

      await File.create({
        objectId: object.id,
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1000,
        path: '/uploads/test.jpg'
      });

      const response = await request(app)
        .get('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      const feedObject = response.body.data.objects.find((o: any) => o.id === object.id);
      expect(feedObject).toBeDefined();
      expect(feedObject).toHaveProperty('author');
      expect(feedObject.author.userName).toBe('user1');
      expect(feedObject).toHaveProperty('location');
      expect(feedObject.location.description).toBe('Test Location');
      expect(feedObject.files).toHaveLength(1);
    });

    it('should include isSaved field when authenticated', async () => {
      const object = await Object.create({
        title: 'Saved Object',
        description: 'Desc',
        userId: user2.id
      });

      const savedList = await SavedList.findOne({ where: { userId: user1.id } });
      await SavedListObject.create({
        savedListId: savedList!.id,
        objectId: object.id
      });

      const response = await request(app)
        .get('/api/v1/objects')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      const feedObject = response.body.data.objects.find((o: any) => o.id === object.id);
      expect(feedObject.isSaved).toBe(true);
    });

    it('should only mark objects saved in the authenticated user list', async () => {
      const savedObject = await Object.create({
        title: 'Saved for user 2',
        description: 'Desc',
        userId: user1.id,
      });
      const unsavedObject = await Object.create({
        title: 'Not saved for user 2',
        description: 'Desc',
        userId: user1.id,
      });
      const savedList = await SavedList.findOne({ where: { userId: user2.id } });
      await SavedListObject.create({
        savedListId: savedList!.id,
        objectId: savedObject.id,
      });

      const response = await request(app)
        .get('/api/v1/objects')
        .set('Authorization', 'Bearer ' + accessToken2)
        .expect(200);

      const feedObjects = response.body.data.objects;
      expect(feedObjects.find((item: any) => item.id === savedObject.id).isSaved).toBe(true);
      expect(feedObjects.find((item: any) => item.id === unsavedObject.id).isSaved).toBe(false);
    });

    it('should work without authentication (optional auth)', async () => {
      const response = await request(app)
        .get('/api/v1/objects')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toBeDefined();
    });
  });

  describe('GET /api/v1/objects/:id', () => {
    let object: any;

    beforeEach(async () => {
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

      await File.create({
        objectId: object.id,
        filename: 'test.jpg',
        originalName: 'test.jpg',
        mimeType: 'image/jpeg',
        size: 1000,
        path: '/uploads/test.jpg'
      });
    });

    it('should return object by id', async () => {
      const response = await request(app)
        .get(`/api/v1/objects/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Obxeto atopado');
      expect(response.body.data.object.id).toBe(object.id);
      expect(response.body.data.object.title).toBe('Test Object');
      expect(response.body.data.object).toHaveProperty('location');
      expect(response.body.data.object.files).toHaveLength(1);
    });

    it('should return 404 for non-existent object', async () => {
      const response = await request(app)
        .get('/api/v1/objects/99999')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('PUT /api/v1/objects/:id', () => {
    let object: any;

    beforeEach(async () => {
      object = await Object.create({
        title: 'Original Title',
        description: 'Original Description',
        userId: user1.id
      });
    });

    it('should update object by owner', async () => {
      const response = await request(app)
        .put(`/api/v1/objects/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({
          title: 'Updated Title',
          description: 'Updated Description'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Obxeto actualizado correctamente');
      expect(response.body.data.object.title).toBe('Updated Title');
      expect(response.body.data.object.description).toBe('Updated Description');
    });

    it('should fail when non-owner tries to update', async () => {
      const response = await request(app)
        .put(`/api/v1/objects/${object.id}`)
        .set('Authorization', `Bearer ${accessToken2}`)
        .send({
          title: 'Hacked Title'
        })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHORIZATION_ERROR');
    });

    it('should fail with invalid id', async () => {
      const response = await request(app)
        .put('/api/v1/objects/invalid')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ title: 'New Title' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .put(`/api/v1/objects/${object.id}`)
        .send({ title: 'New Title' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('DELETE /api/v1/objects/:id', () => {
    let object: any;

    beforeEach(async () => {
      object = await Object.create({
        title: 'To Delete',
        description: 'Will be deleted',
        userId: user1.id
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

    it('should delete object by owner', async () => {
      const response = await request(app)
        .delete(`/api/v1/objects/${object.id}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(204);

      const deletedObject = await Object.findByPk(object.id, { paranoid: false });
      expect(deletedObject).not.toBeNull();
      expect(deletedObject!.deletedAt).not.toBeNull();
    });

    it('should fail when non-owner tries to delete', async () => {
      const response = await request(app)
        .delete(`/api/v1/objects/${object.id}`)
        .set('Authorization', `Bearer ${accessToken2}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHORIZATION_ERROR');
    });

    it('should fail with invalid id', async () => {
      const response = await request(app)
        .delete('/api/v1/objects/invalid')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/api/v1/objects/${object.id}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });
});