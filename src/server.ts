import app from './app.js';
import { env } from './config/env.config.js';
import logger from './config/logger.config.js';
import { connectDatabase, disconnectDatabase } from './config/prisma-client.js';
import { verifyDockerConnection } from './execution-engine/docker.client.js';
import { pullAllImages } from './execution-engine/image.manage.js';

const startServer = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL before accepting requests.
    await connectDatabase();
    await verifyDockerConnection();
    await pullAllImages();
    const server = app.listen(env.PORT, () => {
      logger.info(`Code execution engine running on port ${env.PORT}`);
    });

    // Prevent multiple shutdown attempts.
    let isShuttingDown = false;

    const shutdown = (signal: string): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      logger.info(`${signal} received. Starting graceful shutdown...`);

      server.close((error) => {
        void (async () => {
          try {
            if (error) {
              logger.error('HTTP server shutdown failed', { error });
            }

            await disconnectDatabase();

            logger.info('Application shutdown completed.');

            process.exit(error ? 1 : 0);
          } catch (shutdownError) {
            logger.error('Graceful shutdown failed', {
              error: shutdownError,
            });

            process.exit(1);
          }
        })();
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // An uncaught exception leaves the process in an unknown state.
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught exception', {
        error: error.message,
        stack: error.stack,
      });

      process.exit(1);
    });

    process.on('unhandledRejection', (reason: unknown) => {
      logger.error('Unhandled promise rejection', { reason });

      shutdown('unhandledRejection');
    });
  } catch (error) {
    logger.error('Application startup failed', { error });

    await disconnectDatabase().catch((disconnectError: unknown) => {
      logger.error('Database cleanup failed', {
        error: disconnectError,
      });
    });

    process.exit(1);
  }
};

void startServer();
