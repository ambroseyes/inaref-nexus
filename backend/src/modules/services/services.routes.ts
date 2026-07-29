import { Router } from 'express';
import * as controller from './services.controller';

export const servicesRouter = Router();

servicesRouter.get('/', controller.listHandler);
servicesRouter.get('/:id', controller.showHandler);
servicesRouter.get('/:id/therapists', controller.therapistsForServiceHandler);
servicesRouter.get('/:id/therapists/available', controller.availableTherapistsForServiceHandler);
