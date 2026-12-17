import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { BadRequestError } from '../errors/app.error.js';

const validate = (schema: ZodType): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(new BadRequestError(result.error.issues.map((issue) => issue.message).join(', ')));

      return;
    }

    req.body = result.data;

    next();
  };
};

export default validate;
