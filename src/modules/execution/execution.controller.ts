import type { Request, Response } from 'express';

import catchAsync from '../../utils/catch-async.js';
import { sendResponse } from '../../utils/api-response.js';

import { executeCodeService } from './execution.service.js';

export const executeCodeController = catchAsync(async (req: Request, res: Response) => {
  const request = req.body;

  const result = await executeCodeService(request);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Code executed successfully.',
    data: result,
  });
});
