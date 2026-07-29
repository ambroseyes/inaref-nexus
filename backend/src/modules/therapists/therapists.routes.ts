import { Router } from 'express';
import * as controller from './therapists.controller';

export const therapistsRouter = Router();

therapistsRouter.get('/', controller.listHandler);
therapistsRouter.get('/:id', controller.showHandler);
therapistsRouter.get('/:id/services', controller.servicesForTherapistHandler);
