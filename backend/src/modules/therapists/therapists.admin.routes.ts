import { Router } from 'express';
import { validateBody } from '@/middleware/validate';
import { therapistInputSchema, therapistUpdateSchema } from './therapists.validation';
import * as controller from './therapists.controller';

export const adminTherapistsRouter = Router();

adminTherapistsRouter.get('/', controller.listHandler);
adminTherapistsRouter.get('/:id', controller.showHandler);
adminTherapistsRouter.post('/', validateBody(therapistInputSchema), controller.createHandler);
adminTherapistsRouter.put('/:id', validateBody(therapistUpdateSchema), controller.updateHandler);
adminTherapistsRouter.delete('/:id', controller.deleteHandler);
