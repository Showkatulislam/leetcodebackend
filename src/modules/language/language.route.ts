import { Router } from 'express';
import { getLanguages } from './language.controller.js';

const languageRouter = Router();

languageRouter.get('/', getLanguages);

export default languageRouter;
