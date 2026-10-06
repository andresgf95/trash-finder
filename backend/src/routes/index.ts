import { Router } from 'express';
import authRoutes from './authRoutes';
import objectRoutes from './objectRoutes';
import fileRoutes from './fileRoutes';
import userRoutes from './userRoutes';
import savedListRoutes from './savedListRoutes';
import reportRoutes from './reportRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/objects', reportRoutes);
router.use('/objects', objectRoutes);
router.use('/files', fileRoutes);
router.use('/users', userRoutes);
router.use('/savedList', savedListRoutes);

let startTime = Date.now();

router.get('/health', (_, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1000)
  });
});

export default router;