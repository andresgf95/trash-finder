import cron from 'node-cron';
import { authService } from '@services/authService';
import { swapService } from '@services/swapService';

export function startCleanupTasks(): () => void {
  const tokenCleanup = cron.schedule('0 * * * *', () => {
    void authService
      .cleanupExpiredTokens()
      .then(deleted => {
        if (deleted > 0) {
          console.log(`🧹 Cleaned up ${deleted} expired refresh tokens`);
        }
      })
      .catch(error => {
        console.error('❌ Error cleaning up expired tokens:', error);
      });
  });

  const swapCleanup = cron.schedule('*/15 * * * *', () => {
    void swapService
      .expireAcceptedReservations()
      .then(expired => {
        if (expired > 0) {
          console.log(`🧹 Expired ${expired} accepted swap reservations`);
        }
      })
      .catch(error => {
        console.error('❌ Error expiring swap reservations:', error);
      });
  });

  console.log('⏰ Cleanup tasks scheduled');

  return () => {
    tokenCleanup.stop();
    swapCleanup.stop();
    console.log('⏹️ Cleanup tasks stopped');
  };
}
