import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, Object, Location, File, RefreshToken } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Objects Search API', () => {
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

    // Create objects with different locations and titles for search testing
    // Santiago de Compostela area
    const obj1 = await Object.create({
      title: 'Mesa de madeira antiga',
      description: 'Mesa de roble para restaurar',
      userId: user1.id
    });
    await Location.create({
      objectId: obj1.id,
      description: 'Rúa do Franco, Santiago',
      latitude: 42.8792,
      longitude: -8.5448
    });

    const obj2 = await Object.create({
      title: 'Cadeira de escritorio',
      description: 'Cadeira ergonómica con rodas',
      userId: user1.id
    });
    await Location.create({
      objectId: obj2.id,
      description: 'Av. de Madrid, Santiago',
      latitude: 42.8805,
      longitude: -8.5420
    });

    // A Coruña area (~75km from Santiago)
    const obj3 = await Object.create({
      title: 'Estantería metálica',
      description: 'Estantería de 5 baldas',
      userId: user2.id
    });
    await Location.create({
      objectId: obj3.id,
      description: 'Rúa Real, A Coruña',
      latitude: 43.3623,
      longitude: -8.4115
    });

    // Vigo area (~95km from Santiago)
    const obj4 = await Object.create({
      title: 'Lámpara vintage',
      description: 'Lámpara de pe anos 70',
      userId: user2.id,
      type: 'giveaway',
    });
    await Location.create({
      objectId: obj4.id,
      description: 'Praza de España, Vigo',
      latitude: 42.2406,
      longitude: -8.7207
    });
  });

  describe('GET /api/v1/objects/search', () => {
    it('should return all objects without filters', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(4);
    });

    it('should filter by text query (title)', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?q=mesa')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(1);
      expect(response.body.data.objects[0].title).toBe('Mesa de madeira antiga');
    });

    it('should filter by object type', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?type=giveaway')
        .expect(200);

      expect(response.body.data.objects).toHaveLength(1);
      expect(response.body.data.objects[0].type).toBe('giveaway');
    });

    it('should expose only rounded coordinates', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?q=mesa')
        .expect(200);

      expect(response.body.data.objects[0].location.latitude).toBe(42.879);
      expect(response.body.data.objects[0].location.longitude).toBe(-8.545);
    });

    it('should filter by text query (description)', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?q=rodas')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(1);
      expect(response.body.data.objects[0].title).toBe('Cadeira de escritorio');
    });

    it('should filter by geographic radius (10km from Santiago)', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?latitude=42.8792&longitude=-8.5448&radius=10000')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      // Should find objects in Santiago (obj1, obj2) but not A Coruña or Vigo
      expect(response.body.data.objects.length).toBeGreaterThanOrEqual(2);
      const titles = response.body.data.objects.map((o: any) => o.title);
      expect(titles).toContain('Mesa de madeira antiga');
      expect(titles).toContain('Cadeira de escritorio');
    });

    it('applies the exact radius before cursor pagination', async () => {
      const outsideObject = await Object.create({
        title: 'Obxecto fóra do radio',
        description: 'Dentro da caixa xeográfica pero fóra do radio circular',
        userId: user2.id,
      });
      await Location.create({
        objectId: outsideObject.id,
        description: 'Fóra do radio',
        latitude: 42.9492,
        longitude: -8.4748,
      });

      const firstPage = await request(app)
        .get('/api/v1/objects/search?latitude=42.8792&longitude=-8.5448&radius=8000&limit=1')
        .expect(200);
      expect(firstPage.body.data.objects).toHaveLength(1);
      expect(firstPage.body.data.hasMore).toBe(true);

      const secondPage = await request(app)
        .get(
          `/api/v1/objects/search?latitude=42.8792&longitude=-8.5448&radius=8000&limit=1&cursor=${encodeURIComponent(firstPage.body.data.nextCursor)}`
        )
        .expect(200);
      const titles = [
        ...firstPage.body.data.objects,
        ...secondPage.body.data.objects,
      ].map((item: { title: string }) => item.title);

      expect(titles).toHaveLength(2);
      expect(titles).toContain('Mesa de madeira antiga');
      expect(titles).toContain('Cadeira de escritorio');
      expect(titles).not.toContain('Obxecto fóra do radio');
      expect(secondPage.body.data.hasMore).toBe(false);
    });

    it('combines text filters with cursor pagination', async () => {
      await Object.create({
        title: 'Mesa de madeira pequena',
        description: 'Outra mesa para restaurar',
        userId: user2.id,
      });

      const firstPage = await request(app)
        .get('/api/v1/objects/search?q=mesa&limit=1')
        .expect(200);
      expect(firstPage.body.data.objects).toHaveLength(1);
      expect(firstPage.body.data.hasMore).toBe(true);

      const secondPage = await request(app)
        .get(`/api/v1/objects/search?q=mesa&limit=1&cursor=${encodeURIComponent(firstPage.body.data.nextCursor)}`)
        .expect(200);
      expect(secondPage.body.data.objects).toHaveLength(1);
      expect(secondPage.body.data.objects[0].title).toContain('Mesa');
      expect(secondPage.body.data.hasMore).toBe(false);
    });

    it('handles radius searches across the antimeridian', async () => {
      const nearObject = await Object.create({
        title: 'Cerca del antimeridiano',
        description: 'Nunha localización ao outro lado do meridiano',
        userId: user1.id,
      });
      await Location.create({
        objectId: nearObject.id,
        description: 'Pacífico',
        latitude: 0,
        longitude: -179.99,
      });
      const farObject = await Object.create({
        title: 'Lonxe do antimeridiano',
        description: 'Fóra do radio',
        userId: user2.id,
      });
      await Location.create({
        objectId: farObject.id,
        description: 'Pacífico',
        latitude: 0,
        longitude: -179.9,
      });

      const response = await request(app)
        .get('/api/v1/objects/search?latitude=0&longitude=179.99&radius=5000')
        .expect(200);

      expect(response.body.data.objects.map((item: { title: string }) => item.title)).toEqual([
        'Cerca del antimeridiano',
      ]);
    });

    it('should filter by geographic radius (100km from Santiago - should include A Coruña)', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?latitude=42.8792&longitude=-8.5448&radius=100000')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      // Should find all 4 objects within 100km
      expect(response.body.data.objects).toHaveLength(4);
    });

    it('should filter by tags', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?tags=mesa,cadeira')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(2);
      const titles = response.body.data.objects.map((o: any) => o.title);
      expect(titles).toContain('Mesa de madeira antiga');
      expect(titles).toContain('Cadeira de escritorio');
    });

    it('should combine text query with geographic filter', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?q=mesa&latitude=42.8792&longitude=-8.5448&radius=10000')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(1);
      expect(response.body.data.objects[0].title).toBe('Mesa de madeira antiga');
    });

    it('should support pagination with cursor', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?limit=2')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(2);
      expect(response.body.data.hasMore).toBe(true);
      expect(response.body.data.nextCursor).toBeDefined();

      const cursor = response.body.data.nextCursor;
      const response2 = await request(app)
        .get(`/api/v1/objects/search?limit=2&cursor=${cursor}`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response2.body.success).toBe(true);
      expect(response2.body.data.objects).toHaveLength(2);
      // Should be different objects
      expect(response2.body.data.objects[0].id).not.toBe(response.body.data.objects[0].id);
    });

    it('should work without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?q=mesa')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.objects).toHaveLength(1);
    });

    it('should validate radius bounds', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?latitude=42.8792&longitude=-8.5448&radius=50')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should validate latitude bounds', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?latitude=100&longitude=-8.5448&radius=5000')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should validate longitude bounds', async () => {
      const response = await request(app)
        .get('/api/v1/objects/search?latitude=42.8792&longitude=200&radius=5000')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});