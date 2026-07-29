import { Router } from 'express';
import { validateBody } from '@/middleware/validate';
import { updateAppointmentStatusSchema } from './appointments.validation';
import { listHandler, updateStatusHandler } from './appointments.controller';

export const adminAppointmentsRouter = Router();

adminAppointmentsRouter.get('/', listHandler);
adminAppointmentsRouter.patch('/:id', validateBody(updateAppointmentStatusSchema), updateStatusHandler);
