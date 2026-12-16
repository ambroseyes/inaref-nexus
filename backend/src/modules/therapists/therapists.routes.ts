import { Router } from 'express';
import * as controller from './therapists.controller';

export const therapistsRouter = Router();

therapistsRouter.get('/', controller.publicListHandler);
therapistsRouter.get('/:id', controller.publicShowHandler);
therapistsRouter.get('/:id/services', controller.servicesForTherapistHandler);
