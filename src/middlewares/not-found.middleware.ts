import type { RequestHandler } from 'express';
import { NotFoundError } from '../errors/app.error.js';

const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFoundHandler;
