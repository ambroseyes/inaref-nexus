
import { Router } from 'express';
import { validateBody } from '@/middleware/validate';
import { publicWriteLimiter } from '@/middleware/rateLimiters';
import { createAppointmentSchema } from './appointments.validation';
import { createHandler } from './appointments.controller';

export const appointmentsRouter = Router();

appointmentsRouter.post('/', publicWriteLimiter, validateBody(createAppointmentSchema), createHandler);
