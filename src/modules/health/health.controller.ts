import type { Request, Response } from 'express';
import { sendResponse } from '../../utils/api-response.js';

const getHealth = (_req: Request, res: Response): Response => {
  return sendResponse(res, {
    statusCode: 200,
    message: 'Code execution engine is healthy',
    data: {
      status: 'UP',
      service: 'online-code-execution-engine',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
};

export default getHealth;
