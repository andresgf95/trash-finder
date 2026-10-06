import cron from 'node-cron';
import { authService } from '@services/authService';

export function startCleanupTasks(): void {
  cron.schedule('0 * * * *', async () => {
    try {
      const deleted = await authService.cleanupExpiredTokens();
      if (deleted > 0) {
        console.log(`🧹 Cleaned up ${deleted} expired refresh tokens`);
      }
    } catch (error) {
      console.error('❌ Error cleaning up expired tokens:', error);
    }
  });

  console.log('⏰ Cleanup tasks scheduled');
}