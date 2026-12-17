import type { Readable } from 'node:stream';

import docker from './docker.client.js';
import { getRunTime, getSupportedLanguages } from './runtime.registry.js';
import logger from '../config/logger.config.js';

export const pullImage = async (image: string): Promise<void> => {
  logger.info(`Checking Docker image: ${image}`);

  // Check whether the image already exists locally.
  try {
    await docker.getImage(image).inspect();

    logger.info(`Docker image already available: ${image}`);
    return;
  } catch {
    logger.info(`Docker image not found locally. Pulling: ${image}`);
  }

  // Pull the image.
  const stream: Readable = await docker.pull(image);

  await new Promise<void>((resolve, reject) => {
    docker.modem.followProgress(
      stream,
      (error: Error | null) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      },
      (event: { status?: string; progress?: string }) => {
        logger.info(`Docker pull: ${image}`, {
          status: event.status,
          progress: event.progress,
        });
      },
    );
  });

  logger.info(`Docker image pulled successfully: ${image}`);
};

export const pullAllImages = async (): Promise<void> => {
  const languages = getSupportedLanguages();

  const images = [...new Set(languages.map((language) => getRunTime(language).image))];

  try {
    await Promise.all(images.map((image) => pullImage(image)));

    logger.info('All execution runtime images are ready.');
  } catch (error) {
    logger.error('Failed to prepare execution runtime images.', { error });

    throw new Error('Execution runtime image preparation failed.', {
      cause: error,
    });
  }
};
