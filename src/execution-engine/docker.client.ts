import Docker from 'dockerode';
import logger from '../config/logger.config.js';

const docker = new Docker({
  socketPath: '/home/showkatul-islam/.docker/desktop/docker.sock',
});
export const verifyDockerConnection = async (): Promise<void> => {
  try {
    const dockerInfo = await docker.info();

    logger.info('Docker connection established successfully.', {
      dockerVersion: dockerInfo.ServerVersion,
      operatingSystem: dockerInfo.OperatingSystem,
      architecture: dockerInfo.Architecture,
    });
  } catch (error) {
    logger.error('Unable to connect to Docker Engine.', { error });
    throw new Error('Docker Engine connection failed.');
  }
};

export default docker;
