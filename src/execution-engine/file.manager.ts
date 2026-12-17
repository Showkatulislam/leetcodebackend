import type { Container } from 'dockerode';
import type { runtimeConfig } from './runtime.registry.js';

export const copySourceCodeToContainer = async (
  container: Container,
  runtime: runtimeConfig,
  sourceCode: string,
): Promise<void> => {
  const execInstance = await container.exec({
    Cmd: ['sh', '-c', `cat > /workspace/${runtime.sourceFile}`],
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

  // Wait until the remote Docker process closes its output stream.
  await new Promise<void>((resolve, reject) => {
    let settled = false;

    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      stream.destroy();
      reject(new Error('Source transfer timed out.'));
    }, 5000);

    const cleanup = (): void => {
      clearTimeout(timeout);
      stream.removeListener('error', onError);
      stream.removeListener('end', onEnd);
    };

    const onError = (error: Error): void => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };

    const onEnd = (): void => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    stream.once('error', onError);
    stream.once('end', onEnd);

    // Send source code and signal EOF to the remote process.
    stream.end(Buffer.from(sourceCode, 'utf8'));
  });

  const inspection = await execInstance.inspect();

  if (inspection.Running || inspection.ExitCode !== 0) {
    throw new Error(
      `Failed to write source code. Running: ${inspection.Running}, Exit code: ${inspection.ExitCode}`,
    );
  }
};
