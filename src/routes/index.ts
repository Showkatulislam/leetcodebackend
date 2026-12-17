import { Router } from 'express';
import healthRouter from '../modules/health/health.route.js';
import languageRouter from '../modules/language/language.route.js';
import executionRouter from '../modules/execution/execution.route.js';

const apiRouter = Router();

// Health check
apiRouter.use('/health', healthRouter);
apiRouter.use('/languages', languageRouter);
apiRouter.use('/executions', executionRouter);

export default apiRouter;
