import { Router } from 'express';
import { validateBody, validateQuery } from '@/middleware/validate';
import { createUserSchema, listUsersQuerySchema, updateUserSchema } from './users.validation';
import { createHandler, listHandler, updateHandler } from './users.controller';

export const adminUsersRouter = Router();

adminUsersRouter.get('/', validateQuery(listUsersQuerySchema), listHandler);
adminUsersRouter.post('/', validateBody(createUserSchema), createHandler);
adminUsersRouter.patch('/:id', validateBody(updateUserSchema), updateHandler);
