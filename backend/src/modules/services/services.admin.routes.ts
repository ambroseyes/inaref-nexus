import { Router } from 'express';
import { validateBody } from '@/middleware/validate';
import { serviceInputSchema, serviceUpdateSchema } from './services.validation';
import * as controller from './services.controller';

export const adminServicesRouter = Router();

adminServicesRouter.get('/', controller.listHandler);
adminServicesRouter.get('/:id', controller.showHandler);
adminServicesRouter.post('/', validateBody(serviceInputSchema), controller.createHandler);
adminServicesRouter.put('/:id', validateBody(serviceUpdateSchema), controller.updateHandler);
adminServicesRouter.delete('/:id', controller.deleteHandler);
