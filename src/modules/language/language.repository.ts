import prisma from '../../config/prisma-client.js';

export const findActiveLanguages = async () => {
  return prisma.language.findMany({
    where: {
      isActive: true,
    },

    select: {
      id: true,
      name: true,
      slug: true,
      version: true,
      isActive: true,
      createdAt: true,
    },

    orderBy: {
      name: 'asc',
    },
  });
};
