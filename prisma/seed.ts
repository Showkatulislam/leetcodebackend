import prisma from '../src/config/prisma-client.js';
import logger from '../src/config/logger.config.js';

const languages = [
  {
    name: 'Python',
    slug: 'python',
    version: '3.x',
  },
  {
    name: 'C++',
    slug: 'cpp',
    version: '17',
  },
];

const seedLanguages = async (): Promise<void> => {
  try {
    for (const language of languages) {
      await prisma.language.upsert({
        where: {
          slug: language.slug,
        },

        update: {
          name: language.name,
          version: language.version,
          isActive: true,
        },

        create: {
          ...language,
          isActive: true,
        },
      });

      logger.info(`Language seeded: ${language.name}`);
    }

    logger.info('Language seeding completed.');
  } catch (error) {
    logger.error('Language seeding failed.', { error });
    throw error;
  }
};

seedLanguages()
  .catch((error: unknown) => {
    logger.error('Seed script failed.', { error });
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
