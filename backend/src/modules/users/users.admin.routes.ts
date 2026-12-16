import { Router } from 'express';
import { validateBody, validateQuery } from '@/middleware/validate';
import { createUserSchema, listUsersQuerySchema, updateUserSchema } from './users.validation';
import { createHandler, listHandler, resetMfaHandler, updateHandler } from './users.controller';

export const adminUsersRouter = Router();

adminUsersRouter.get('/', validateQuery(listUsersQuerySchema), listHandler);
adminUsersRouter.post('/', validateBody(createUserSchema), createHandler);
adminUsersRouter.patch('/:id', validateBody(updateUserSchema), updateHandler);
// Récupération contrôlée : efface le second facteur d'un collègue (sessions révoquées, action auditée).
adminUsersRouter.post('/:id/mfa/reset', resetMfaHandler);
