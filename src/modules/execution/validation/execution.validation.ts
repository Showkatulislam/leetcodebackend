import { z } from 'zod';

import { EXECUTION_LIMITS } from '../../../execution-engine/execution.constants.js';

export const executeCodeSchema = z
  .object({
    sourceCode: z
      .string()
      .min(1, 'Source code cannot be empty.')
      .max(EXECUTION_LIMITS.MAX_CODE_BYTES, 'Source code exceeds the maximum allowed size.'),

    language: z.enum(['python', 'cpp']),

    stdin: z.string().max(100_000, 'Standard input is too large.').optional(),
  })
  .strict();

export type ExecuteCodeInput = z.infer<typeof executeCodeSchema>;
