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
    try {
      await getSequelize().authenticate();
      res.json({ status: 'ready', timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'unready', timestamp: new Date().toISOString() });
    }
  })
);

export default router;
