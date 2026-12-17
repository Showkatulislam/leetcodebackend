import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

import { env } from './env.config.js';
import logger from './logger.config.js';

// Create PostgreSQL driver adapter.
const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

// Create one reusable Prisma Client instance.
const prisma = new PrismaClient({
  adapter,
});

// Connect to PostgreSQL.
export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();

    logger.info('PostgreSQL database connected successfully.');
  } catch (error) {
    logger.error('PostgreSQL database connection failed.', {
      error,
    });

    throw error;
  }
};

// Disconnect from PostgreSQL.
export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();

  logger.info('PostgreSQL database disconnected.');
};

export default prisma;
