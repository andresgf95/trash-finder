import request from 'supertest';
import { createApp } from '@app';
import { closeDatabase, connectDatabase, syncDatabase } from '@config/database';
import { Company, ImpactMetrics, Notification, Object, Swap, User } from '@models';
import { hashPassword } from '@utils/password';
import { signAccessToken } from '@utils/jwt';
import { swapService, SWAP_RESERVATION_TTL_MS } from '@services/swapService';
import { impactService } from '@services/impactService';

describe('Circular economy APIs', () => {
  const app = createApp();
  let user1: User;
  let user2: User;
  let admin: User;
  let token1: string;
  let token2: string;
  let adminToken: string;
  let offeredObject: Object;
  let wantedObject: Object;

  beforeAll(async () => {
    await connectDatabase();
    await syncDatabase(true);
  });

  beforeEach(async () => {
    await Swap.destroy({ where: {}, force: true });
    await ImpactMetrics.destroy({ where: {}, force: true });
    await Notification.destroy({ where: {}, force: true });
    await Company.destroy({ where: {}, force: true });
    await Object.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });

    const passwordHash = await hashPassword('Test123!@#');
    user1 = await User.create({
      userName: 'circular-user-1',
      email: 'circular1@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    user2 = await User.create({
      userName: 'circular-user-2',
      email: 'circular2@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
    });
    admin = await User.create({
      userName: 'circular-admin',
      email: 'circular-admin@example.com',
      passwordHash,
      karma: 0,
      tokenVersion: 0,
      role: 'admin',
    });
    token1 = signAccessToken({ userId: user1.id, username: user1.userName });
    token2 = signAccessToken({ userId: user2.id, username: user2.userName });
    adminToken = signAccessToken({ userId: admin.id, username: admin.userName });

    offeredObject = await Object.create({
      title: 'Bicicleta',
      description: 'Bicicleta para trueque',
      userId: user1.id,
      type: 'swap',
      estimatedWeightKg: 12,
      estimatedCo2eKg: 4,
    });
    wantedObject = await Object.create({
      title: 'Estantería',
      description: 'Estantería dispoñible',
      userId: user2.id,
      type: 'swap',
      estimatedWeightKg: 8,
      estimatedCo2eKg: 3,
    });
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it('creates and restricts company ownership', async () => {
    const created = await request(app)
      .post('/api/v1/companies')
      .set('Authorization', `Bearer ${token1}`)
      .send({ name: 'Circular Norte', slug: 'circular-norte' })
      .expect(201);

    expect(created.body.data.company.userId).toBe(user1.id);

    await request(app)
      .put(`/api/v1/companies/${created.body.data.company.id}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ name: 'Non autorizado' })
      .expect(403);

    await request(app).get('/api/v1/companies/circular-norte').expect(200);
  });

  it('requires an administrative review for company verification', async () => {
    const created = await request(app)
      .post('/api/v1/companies')
      .set('Authorization', `Bearer ${token1}`)
      .send({ name: 'Empresa Pendiente', slug: 'empresa-pendiente' })
      .expect(201);
    const companyId = created.body.data.company.id;

    await request(app)
      .post(`/api/v1/companies/${companyId}/verify/request`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    await request(app)
      .post(`/api/v1/companies/${companyId}/verify`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(403);

    const verified = await request(app)
      .post(`/api/v1/companies/${companyId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(verified.body.data.company.verified).toBe(true);
    expect(verified.body.data.company.verificationStatus).toBe('approved');
    expect(verified.body.data.company.verifiedByUserId).toBe(admin.id);
  });

  it('creates a swap and allows only the receiver to accept it', async () => {
    const created = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        offeredObjectId: offeredObject.id,
        wantedObjectId: wantedObject.id,
        wantedDescription: 'Unha estantería',
      })
      .expect(201);

    const swapId = created.body.data.swap.id;

    await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(403);

    await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    expect((await Swap.findByPk(swapId))?.status).toBe('accepted');
    expect((await Object.findByPk(offeredObject.id))?.availability).toBe('reserved');
    expect((await Object.findByPk(wantedObject.id))?.availability).toBe('reserved');

    await request(app)
      .post(`/api/v1/swaps/${swapId}/complete`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);

    expect((await Swap.findByPk(swapId))?.status).toBe('accepted');
    const partiallyConfirmed = await Swap.findByPk(swapId);
    expect(
      partiallyConfirmed?.proposerConfirmedAt || partiallyConfirmed?.receiverConfirmedAt
    ).not.toBeNull();
    expect((await Object.findByPk(offeredObject.id))?.availability).toBe('reserved');

    await request(app)
      .post(`/api/v1/swaps/${swapId}/complete`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    expect((await Swap.findByPk(swapId))?.status).toBe('completed');
    expect((await Object.findByPk(offeredObject.id))?.availability).toBe('transferred');
    expect((await Object.findByPk(wantedObject.id))?.availability).toBe('transferred');
  });

  it('lists the authenticated user swaps', async () => {
    const response = await request(app)
      .get('/api/v1/swaps/my')
      .set('Authorization', 'Bearer ' + token1)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.swaps).toEqual([]);
    expect(response.body.data.hasMore).toBe(false);
    expect(response.body.data.nextCursor).toBeNull();
  });

  it('paginates swaps with a stable cursor', async () => {
    const newest = Date.now();
    for (const secondsAgo of [0, 1, 2]) {
      await Swap.create({
        proposerId: user1.id,
        receiverId: user2.id,
        offeredObjectId: offeredObject.id,
        wantedObjectId: wantedObject.id,
        status: 'pending',
        proposedAt: new Date(newest - secondsAgo * 1000),
      });
    }

    const firstPage = await request(app)
      .get('/api/v1/swaps/my?limit=1')
      .set('Authorization', 'Bearer ' + token1)
      .expect(200);

    expect(firstPage.body.data.swaps).toHaveLength(1);
    expect(firstPage.body.data.hasMore).toBe(true);
    expect(firstPage.body.data.nextCursor).toEqual(expect.any(String));

    const secondPage = await request(app)
      .get(`/api/v1/swaps/my?limit=1&cursor=${encodeURIComponent(firstPage.body.data.nextCursor)}`)
      .set('Authorization', 'Bearer ' + token1)
      .expect(200);

    expect(secondPage.body.data.swaps).toHaveLength(1);
    expect(secondPage.body.data.swaps[0].id).not.toBe(firstPage.body.data.swaps[0].id);
  });

  it('paginates notifications and preserves the unread total', async () => {
    for (const secondsAgo of [0, 1, 2]) {
      await Notification.create({
        userId: user1.id,
        type: 'swap_created',
        title: `Notificación ${secondsAgo}`,
        message: 'Actualización de prueba',
        readAt: null,
        createdAt: new Date(Date.now() - secondsAgo * 1000),
      });
    }

    const firstPage = await request(app)
      .get('/api/v1/notifications?limit=1')
      .set('Authorization', 'Bearer ' + token1)
      .expect(200);

    expect(firstPage.body.data.notifications).toHaveLength(1);
    expect(firstPage.body.data.unreadCount).toBe(3);
    expect(firstPage.body.data.hasMore).toBe(true);
    expect(firstPage.body.data.nextCursor).toEqual(expect.any(String));

    const secondPage = await request(app)
      .get(
        `/api/v1/notifications?limit=1&cursor=${encodeURIComponent(firstPage.body.data.nextCursor)}`
      )
      .set('Authorization', 'Bearer ' + token1)
      .expect(200);

    expect(secondPage.body.data.notifications).toHaveLength(1);
    expect(secondPage.body.data.notifications[0].id).not.toBe(
      firstPage.body.data.notifications[0].id
    );
  });

  it('creates notifications and exposes swap conversion metrics', async () => {
    const created = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({ offeredObjectId: offeredObject.id, wantedObjectId: wantedObject.id })
      .expect(201);
    const swapId = created.body.data.swap.id;

    const notifications = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);
    expect(notifications.body.data.notifications).toHaveLength(1);
    expect(notifications.body.data.unreadCount).toBe(1);

    await request(app)
      .post(`/api/v1/notifications/${notifications.body.data.notifications[0].id}/read`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    const metrics = await request(app)
      .get('/api/v1/swaps/metrics')
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);
    expect(metrics.body.data.accepted).toBe(1);
    expect(metrics.body.data.completionRate).toBe(0);
  });

  it('respects disabled notification preferences', async () => {
    await request(app)
      .put('/api/v1/users/profile')
      .set('Authorization', `Bearer ${token2}`)
      .send({ notificationPreferences: { swap_created: false } })
      .expect(200);

    await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({ offeredObjectId: offeredObject.id, wantedObjectId: wantedObject.id })
      .expect(201);

    const notifications = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);
    expect(notifications.body.data.notifications).toHaveLength(0);
  });

  it('expires accepted reservations and releases their objects', async () => {
    const created = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({ offeredObjectId: offeredObject.id, wantedObjectId: wantedObject.id })
      .expect(201);
    const swapId = created.body.data.swap.id;

    await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    await Swap.update(
      { acceptedAt: new Date(Date.now() - SWAP_RESERVATION_TTL_MS - 1000) },
      { where: { id: swapId } }
    );

    await expect(swapService.expireAcceptedReservations()).resolves.toBe(1);
    expect((await Swap.findByPk(swapId))?.status).toBe('cancelled');
    expect((await Object.findByPk(offeredObject.id))?.availability).toBe('available');
    expect((await Object.findByPk(wantedObject.id))?.availability).toBe('available');
  });

  it('releases reserved objects when an accepted swap is cancelled', async () => {
    const created = await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        offeredObjectId: offeredObject.id,
        wantedObjectId: wantedObject.id,
      })
      .expect(201);
    const swapId = created.body.data.swap.id;

    await request(app)
      .post(`/api/v1/swaps/${swapId}/accept`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);
    await request(app)
      .post(`/api/v1/swaps/${swapId}/cancel`)
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);

    expect((await Swap.findByPk(swapId))?.status).toBe('cancelled');
    expect((await Object.findByPk(offeredObject.id))?.availability).toBe('available');
    expect((await Object.findByPk(wantedObject.id))?.availability).toBe('available');
  });

  it('rejects a second active swap using an already committed object', async () => {
    await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        offeredObjectId: offeredObject.id,
        wantedObjectId: wantedObject.id,
      })
      .expect(201);

    const secondObject = await Object.create({
      title: 'Lámpara',
      description: 'Lámpara para trueque',
      userId: user1.id,
      type: 'swap',
    });

    await request(app)
      .post('/api/v1/swaps')
      .set('Authorization', `Bearer ${token1}`)
      .send({
        offeredObjectId: secondObject.id,
        wantedObjectId: wantedObject.id,
      })
      .expect(409);
  });

  it('returns aggregated impact for the authenticated user and globally', async () => {
    const transferredAt = new Date();
    await offeredObject.update({ availability: 'transferred', transferredAt });
    await wantedObject.update({ availability: 'transferred', transferredAt });
    await Swap.create({
      proposerId: user1.id,
      receiverId: user2.id,
      offeredObjectId: offeredObject.id,
      wantedObjectId: wantedObject.id,
      status: 'completed',
      proposedAt: transferredAt,
      acceptedAt: transferredAt,
      proposerConfirmedAt: transferredAt,
      receiverConfirmedAt: transferredAt,
      completedAt: transferredAt,
    });

    const userImpact = await request(app)
      .get('/api/v1/impact/user')
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);
    expect(userImpact.body.data.objectsCount).toBe(1);
    expect(userImpact.body.data.completedSwapsCount).toBe(1);
    expect(userImpact.body.data).not.toHaveProperty('totalKg');
    expect(userImpact.body.data).not.toHaveProperty('co2eKg');

    const globalImpact = await request(app).get('/api/v1/impact/global').expect(200);
    expect(globalImpact.body.data.objectsCount).toBe(2);
    expect(globalImpact.body.data.completedSwapsCount).toBe(1);
    expect(globalImpact.body.data).not.toHaveProperty('co2eKg');
    expect(globalImpact.body.data).not.toHaveProperty('totalKg');

    const receiverImpact = await request(app)
      .get('/api/v1/impact/user')
      .set('Authorization', `Bearer ${token2}`)
      .expect(200);
    expect(receiverImpact.body.data.objectsCount).toBe(1);
    expect(receiverImpact.body.data.completedSwapsCount).toBe(1);
  });

  it('materializes completed transfers idempotently for canonical periods', async () => {
    const transferredAt = new Date();
    await offeredObject.update({ availability: 'transferred', transferredAt });
    await wantedObject.update({ availability: 'transferred', transferredAt });

    await expect(impactService.materialize('month')).resolves.toBeGreaterThan(0);
    await expect(impactService.materialize('month')).resolves.toBeGreaterThan(0);

    const userRows = await ImpactMetrics.findAll({
      where: { entityType: 'user', entityId: user1.id },
    });
    expect(userRows).toHaveLength(1);
    expect(userRows[0].objectsCount).toBe(1);
    expect(Number(userRows[0].totalKg)).toBe(0);
    expect(Number(userRows[0].co2eKg)).toBe(0);

    await request(app).get('/api/v1/impact/leaderboard?type=users&period=month').expect(404);

    await offeredObject.update({ availability: 'available', transferredAt: null });
    await wantedObject.update({ availability: 'available', transferredAt: null });
    await expect(impactService.materialize('month')).resolves.toBe(0);
    await expect(
      ImpactMetrics.count({
        where: { periodStart: userRows[0].periodStart, periodEnd: userRows[0].periodEnd },
      })
    ).resolves.toBe(0);
  });
});
