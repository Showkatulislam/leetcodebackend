import type { Request, Response } from 'express';
import catchAsync from '../../utils/catch-async.js';
import { getActiveLanguages } from './language.service.js';
import { sendResponse } from '../../utils/api-response.js';
import logger from '../../config/logger.config.js';

export const getLanguages = catchAsync(async (_req: Request, res: Response) => {
  logger.info('Iamdmdlldld');
  const langauges = await getActiveLanguages();

  return sendResponse(res, {
    statusCode: 200,
    message: 'Programming languages retrieved successfully.',
    data: langauges,
  });
});
