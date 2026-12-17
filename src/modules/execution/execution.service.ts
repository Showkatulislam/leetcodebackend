import { executeCode } from '../../execution-engine/execution.manager.js';

import type { ExecuteCodeRequest, ExecuteCodeResponse } from './execution.types.js';

export const executeCodeService = async (
  request: ExecuteCodeRequest,
): Promise<ExecuteCodeResponse> => {
  const result = await executeCode(request);

  return result;
};
