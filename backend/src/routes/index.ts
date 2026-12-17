import { Router } from 'express';
import authRoutes from './authRoutes';
import objectRoutes from './objectRoutes';
import fileRoutes from './fileRoutes';
import userRoutes from './userRoutes';
import savedListRoutes from './savedListRoutes';
import reportRoutes from './reportRoutes';
import swapRoutes from './swapRoutes';
import companyRoutes from './companyRoutes';
import impactRoutes from './impactRoutes';
import { getSequelize } from '@config/database';
import { fileService } from '@services/fileService';
import notificationRoutes from './notificationRoutes';
import { asyncHandler } from '@middlewares/errorHandler';

const router = Router();

router.use('/auth', authRoutes);
router.use('/objects', reportRoutes);
router.use('/objects', objectRoutes);
router.use('/files', fileRoutes);
router.use('/users', userRoutes);
router.use('/savedList', savedListRoutes);
router.use('/swaps', swapRoutes);
router.use('/companies', companyRoutes);
router.use('/impact', impactRoutes);
router.use('/notifications', notificationRoutes);

const startTime = Date.now();

router.get('/health', (_, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1000),
  });
});

router.get(
  '/ready',
  asyncHandler(async (_, res) => {
    const [database, storage] = await Promise.allSettled([
      getSequelize().authenticate(),
      fileService.checkAvailability(),
    ]);
    const checks = {
      database: database.status === 'fulfilled',
      storage: storage.status === 'fulfilled',
    };
    const ready = checks.database && checks.storage;
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'unready',
      timestamp: new Date().toISOString(),
      checks,
    });
  })
);

export default router;
