import request from 'supertest';
import { createApp } from '@app';
import { connectDatabase, syncDatabase, closeDatabase, getSequelize } from '@config/database';
import { User, Object, Location, File, RefreshToken, Report } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken, signRefreshToken } from '@utils/jwt';
import { getEnv } from '@config/env';
import crypto from 'crypto';

const env = getEnv();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Reports API', () => {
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
    await Report.destroy({ where: {}, force: true });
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
      karma: 10,
      tokenVersion: 0
    });

    user2 = await User.create({
      userName: 'user2',
      email: 'user2@example.com',
      passwordHash,
      karma: 15,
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
      title: 'Obxeto para reportar',
      description: 'Descrición do obxeto',
      userId: user2.id
    });

    await Location.create({
      objectId: object.id,
      description: 'Localización test',
      latitude: 42.8792,
      longitude: -8.5448
    });
  });

  describe('POST /api/v1/objects/:id/report', () => {
    it('should create a report and decrement author karma by 1', async () => {
      const initialKarma = (await User.findByPk(user2.id))!.karma;

      const response = await request(app)
        .post(`/api/v1/objects/${object.id}/report`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({
          reason: 'Contido inapropiado',
          details: 'Este obxeto contén información falsa'
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Reporte enviado correctamente');
      expect(response.body.data.report.reason).toBe('Contido inapropiado');
      expect(response.body.data.report.status).toBe('pending');

      const updatedAuthor = await User.findByPk(user2.id);
      expect(updatedAuthor!.karma).toBe(initialKarma - 1);
    });

    it('should fail when reporting own object', async () => {
      const ownObject = await Object.create({
        title: 'Meu obxeto',
        description: 'Desc',
        userId: user1.id
      });

      const response = await request(app)
        .post(`/api/v1/objects/${ownObject.id}/report`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ reason: 'Test' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail when reporting twice', async () => {
      await request(app)
        .post(`/api/v1/objects/${object.id}/report`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ reason: 'Primeiro reporte' })
        .expect(201);

      const response = await request(app)
        .post(`/api/v1/objects/${object.id}/report`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ reason: 'Segundo reporte' })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should fail with non-existent object', async () => {
      const response = await request(app)
        .post('/api/v1/objects/99999/report')
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ reason: 'Test' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should fail with missing reason', async () => {
      const response = await request(app)
        .post(`/api/v1/objects/${object.id}/report`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .send({ details: 'So detalles' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post(`/api/v1/objects/${object.id}/report`)
        .send({ reason: 'Test' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('GET /api/v1/objects/:id/reports', () => {
    beforeEach(async () => {
      await Report.create({
        objectId: object.id,
        reporterId: user1.id,
        reason: 'Test report',
        details: 'Details here',
        status: 'pending'
      });
    });

    it('should return reports for an object', async () => {
      const response = await request(app)
        .get(`/api/v1/objects/${object.id}/reports`)
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Lista de reportes obtenida');
      expect(response.body.data.reports).toHaveLength(1);
      expect(response.body.data.reports[0].reason).toBe('Test report');
    });
  });

  describe('GET /api/v1/objects/my-reports', () => {
    beforeEach(async () => {
      await Report.create({
        objectId: object.id,
        reporterId: user1.id,
        reason: 'My report',
        status: 'pending'
      });
    });

    it('should return user reports', async () => {
      const response = await request(app)
        .get('/api/v1/objects/my-reports')
        .set('Authorization', `Bearer ${accessToken1}`)
        .expect(200);

      process.stdout.write('[TEST] Response: ' + JSON.stringify(response.body, null, 2) + '\n');
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Lista de reportes obtenida');
      expect(response.body.data.reports).toHaveLength(1);
      expect(response.body.data.reports[0].reason).toBe('My report');
      expect(response.body.data.reports[0].object.title).toBe('Obxeto para reportar');
    });
  });
});