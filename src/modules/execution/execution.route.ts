import { Router } from 'express';

import validate from '../../middlewares/validate.middleware.js';

import { executeCodeController } from './execution.controller.js';
import { executeCodeSchema } from './validation/execution.validation.js';

const executionRouter = Router();

executionRouter.post('/', validate(executeCodeSchema), executeCodeController);

export default executionRouter;
