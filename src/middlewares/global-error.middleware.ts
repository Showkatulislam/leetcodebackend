import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app.error.js';
import logger from '../config/logger.config.js';
import { env } from '../config/env.config.js';

const globalErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  // Normalize unknown thrown values into Error objects.
  const normalizedError = error instanceof Error ? error : new Error('An unknown error occurred');

  const statusCode = error instanceof AppError ? error.statusCode : 500;

  const message = error instanceof AppError ? error.message : 'Internal server error';

  // Log the full error for debugging and monitoring.
  logger.error(normalizedError.message, {
    stack: normalizedError.stack,
    statusCode,
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === 'development' && {
      stack: normalizedError.stack,
    }),
  });
};

export default globalErrorHandler;
