import type { Container } from 'dockerode';

import { BadRequestError } from '../errors/app.error.js';

import {
  createExecutionContainer,
  startExecutionContainer,
  removeExecutionContainer,
} from './container.manager.js';

import { copySourceCodeToContainer } from './file.manager.js';
import { runContainerCommand } from './process.runner.js';

import { EXECUTION_LIMITS } from './execution.constants.js';

import type { ExecutionRequest, ExecutionResult, ExecutionStatus } from './execution.types.js';
import { getRunTime } from './runtime.registry.js';

const createResult = (
  stdout: string,
  stderr: string,
  exitCode: number | null,
  startedAt: number,
  status: ExecutionStatus,
): ExecutionResult => ({
  stdout,
  stderr,
  exitCode,
  executionTimeMs: Date.now() - startedAt,
  status,
});

export const executeCode = async (request: ExecutionRequest): Promise<ExecutionResult> => {
  const startedAt = Date.now();

  if (Buffer.byteLength(request.sourceCode, 'utf8') > EXECUTION_LIMITS.MAX_CODE_BYTES) {
    throw new BadRequestError('Source code exceeds the maximum allowed size.');
  }

  const runtime = getRunTime(request.language);
  console.log('Selected runtime:', runtime);
  console.log('Docker image:', runtime.image);

  let container: Container | undefined;

  try {
    console.log('[Execution] Creating container...');
    container = await createExecutionContainer(runtime);
    console.log('[Execution] Container created.');

    console.log('[Execution] Starting container...');
    await startExecutionContainer(container);
    console.log('[Execution] Container started.');

    console.log('[Execution] Copying source code...');
    console.log(request)
    await copySourceCodeToContainer(container, runtime, request.sourceCode);
    console.log('[Execution] Source code copied.');

    // Keep the remaining compilation and execution code unchanged.

    // 3. Compile C++ before executing it.
    if (runtime.compileCommand) {
      const compilation = await runContainerCommand(container, runtime.compileCommand);

      if (compilation.timedOut) {
        return createResult(
          compilation.stdout,
          compilation.stderr,
          null,
          startedAt,
          'TIME_LIMIT_EXCEEDED',
        );
      }
      if (compilation.outputLimitExceeded) {
        return createResult(
          compilation.stdout,
          compilation.stderr,
          null,
          startedAt,
          'OUTPUT_LIMIT_EXCEEDED',
        );
      }

      if (compilation.exitCode !== 0) {
        return createResult(
          compilation.stdout,
          compilation.stderr,
          compilation.exitCode,
          startedAt,
          'COMPILATION_ERROR',
        );
      }
    }

    // 4. Execute Python source or the compiled C++ program.
    const execution = await runContainerCommand(
      container,
      runtime.executeCommand,
      request.stdin ?? '',
    );

    if (execution.timedOut) {
      return createResult(
        execution.stdout,
        execution.stderr,
        null,
        startedAt,
        'TIME_LIMIT_EXCEEDED',
      );
    }

    if (execution.outputLimitExceeded) {
      return createResult(
        execution.stdout,
        execution.stderr,
        null,
        startedAt,
        'OUTPUT_LIMIT_EXCEEDED',
      );
    }

    const status: ExecutionStatus = execution.exitCode === 0 ? 'COMPLETED' : 'RUNTIME_ERROR';

    return createResult(execution.stdout, execution.stderr, execution.exitCode, startedAt, status);
  } finally {
    // 5. Always attempt container cleanup.
    if (container) {
      await removeExecutionContainer(container);
    }
  }
};
