import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { env } from './config/env.config.js';
import logger from './config/logger.config.js';

import apiRouter from './routes/index.js';
import notFoundHandler from './middlewares/not-found.middleware.js';
import globalErrorHandler from './middlewares/global-error.middleware.js';

const app = express();

// ========================================
// Security middleware
// ========================================

app.use(helmet());

app.use(
  cors({
    origin: env.NODE_ENV === 'production' ? [] : true,
    credentials: true,
  }),
);

// ========================================
// Request parsing
// ========================================

app.use(
  express.json({
    limit: '1mb',
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: '1mb',
  }),
);

// ========================================
// HTTP request logging
// ========================================

app.use(
  morgan('combined', {
    stream: {
      write: (message: string) => {
        logger.http(message.trim());
      },
    },
  }),
);

// ========================================
// API routes
// ========================================

app.use(env.API_PREFIX, apiRouter);

// ========================================
// 404 handler
// ========================================

app.use(notFoundHandler);

// ========================================
// Global error handler
// ========================================

app.use(globalErrorHandler);

export default app;
