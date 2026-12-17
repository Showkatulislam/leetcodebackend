import type { Container } from 'dockerode';
import type { runtimeConfig } from './runtime.registry.js';
import docker from './docker.client.js';
import { DOCKER_EXECUTION_CONFIG, EXECUTION_LIMITS } from './execution.constants.js';

export const createExecutionContainer = async (runtime: runtimeConfig): Promise<Container> => {
  const container = await docker.createContainer({
    Image: runtime.image,
    Cmd: ['sleep', 'infinity'],
    User: DOCKER_EXECUTION_CONFIG.USER,
    WorkingDir: '/workspace',
    AttachStdin: false,
    AttachStderr: false,
    AttachStdout: false,
    Tty: false,
    HostConfig: {
      AutoRemove: false,

      Memory: EXECUTION_LIMITS.MEMORY_BYTES,
      MemorySwap: EXECUTION_LIMITS.MEMORY_BYTES,
      NanoCpus: 500_000_000,
      PidsLimit: EXECUTION_LIMITS.PIDS_LIMIT,
      // Container security restrictions.
      NetworkMode: DOCKER_EXECUTION_CONFIG.NETWORK_MODE,
      ReadonlyRootfs: DOCKER_EXECUTION_CONFIG.READ_ONLY_ROOTFS,
      CapDrop: ['ALL'],
      SecurityOpt: ['no-new-privileges:true'],

      // Writable workspace without making the container root filesystem writable.
      Tmpfs: {
        '/workspace': 'rw,nosuid,nodev,noexec,size=64m,uid=1000,gid=1000,mode=700',
        '/tmp': 'rw,nosuid,nodev,noexec,size=16m,uid=1000,gid=1000,mode=700',
        '/var/tmp': 'rw,nosuid,nodev,noexec,size=16m,uid=1000,gid=1000,mode=700',
      },
    },
  });
  return container;
};

export const startExecutionContainer = async (container: Container): Promise<void> => {
  await container.start();
};

export const removeExecutionContainer = async (container: Container): Promise<void> => {
  try {
    await container.remove({
      force: true,
      v: true,
    });
  } catch (error) {
    throw new Error('failed to remove execution container', { cause: error });
  }
};
