import cron from 'node-cron';
import { authService } from '@services/authService';
import { swapService } from '@services/swapService';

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

  cron.schedule('*/15 * * * *', async () => {
    try {
      const expired = await swapService.expireAcceptedReservations();
      if (expired > 0) {
        console.log(`🧹 Expired ${expired} accepted swap reservations`);
      }
    } catch (error) {
      console.error('❌ Error expiring swap reservations:', error);
    }
  });

  console.log('⏰ Cleanup tasks scheduled');
}
