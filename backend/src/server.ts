import { createApp } from './app';
import { connectDatabase, closeDatabase } from '@config/database';
import { getEnv, loadEnv } from '@config/env';
import { startCleanupTasks } from '@tasks/cleanupTokens';

loadEnv();
const env = getEnv();

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    const app = createApp();

    const server = app.listen(env.PORT, () => {
      console.log(`🚀 Server running on port ${env.PORT}`);
      console.log(`📍 Environment: ${env.NODE_ENV}`);
      console.log(`🔗 Health check: http://localhost:${env.PORT}${env.API_PREFIX}/health`);
    });

    const stopCleanupTasks = env.NODE_ENV !== 'test' ? startCleanupTasks() : () => undefined;

    const gracefulShutdown = async (signal: string): Promise<void> => {
      console.log(`\n📴 ${signal} received. Starting graceful shutdown...`);
      stopCleanupTasks();

      server.close(async () => {
        console.log('🔌 HTTP server closed');
        await closeDatabase();
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('❌ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (reason: unknown) => {
      console.error('💥 Unhandled Rejection:', reason);
    });

    process.on('uncaughtException', (error: Error) => {
      console.error('💥 Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
