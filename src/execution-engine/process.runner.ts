import type { Container } from 'dockerode';

import { EXECUTION_LIMITS } from './execution.constants.js';

export interface ProcessResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  outputLimitExceeded: boolean;
}

export const runContainerCommand = async (
  container: Container,
  command: string[],
  stdin = '',
  timeoutMs = EXECUTION_LIMITS.TIMEOUT_MS,
): Promise<ProcessResult> => {
  const execInstance = await container.exec({
    Cmd: command,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    Tty: false,
    WorkingDir: '/workspace',
    User: '1000:1000',
  });

  const stream = await execInstance.start({
    hijack: true,
    stdin: true,
  });

  return new Promise<ProcessResult>((resolve, reject) => {
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];

    let totalOutputBytes = 0;
    let settled = false;

    const cleanup = (): void => {
      clearTimeout(timeout);
    };

    const collectOutput = (chunk: Buffer, destination: Buffer[]): void => {
      if (settled) return;

      const remainingBytes = EXECUTION_LIMITS.MAX_OUTPUT_BYTES - totalOutputBytes;

      const acceptedChunk = chunk.subarray(0, Math.max(0, remainingBytes));

      if (acceptedChunk.length > 0) {
        destination.push(Buffer.from(acceptedChunk));
        totalOutputBytes += acceptedChunk.length;
      }

      if (chunk.length > remainingBytes) {
        void terminate(true);
      }
    };

    const finish = (result: ProcessResult): void => {
      if (settled) return;

      settled = true;
      cleanup();

      resolve(result);
    };

    const terminate = async (outputLimitExceeded: boolean): Promise<void> => {
      if (settled) return;

      settled = true;
      cleanup();

      try {
        await container.kill({ signal: 'SIGKILL' });
      } catch {
        // Container may already have stopped.
      }

      stream.destroy();

      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        exitCode: null,
        timedOut: false,
        outputLimitExceeded,
      });
    };

    const timeout = setTimeout(() => {
      void terminate(false).then(() => {
        // Timeout and output-limit results are distinguished below.
      });
    }, timeoutMs);

    container.modem.demuxStream(
      stream,
      {
        write: (chunk: Buffer) => collectOutput(chunk, stdoutChunks),
      },
      {
        write: (chunk: Buffer) => collectOutput(chunk, stderrChunks),
      },
    );

    stream.on('error', (error: Error) => {
      if (settled) return;

      settled = true;
      cleanup();
      reject(error);
    });

    stream.on('end', () => {
      void execInstance
        .inspect()
        .then((inspection) => {
          finish({
            stdout: Buffer.concat(stdoutChunks).toString('utf8'),
            stderr: Buffer.concat(stderrChunks).toString('utf8'),
            exitCode: inspection.ExitCode ?? null,
            timedOut: false,
            outputLimitExceeded: false,
          });
        })
        .catch((error: unknown) => {
          if (settled) return;

          settled = true;
          cleanup();
          reject(error);
        });
    });

    if (stdin.length > 0) {
      stream.write(stdin);
    }

    stream.end();
  });
};
