import { Router } from 'express';
import { validateBody } from '@/middleware/validate';
import { articleInputSchema, articleUpdateSchema } from './articles.validation';
import { listAdminHandler, showAdminHandler, createHandler, updateHandler, deleteHandler } from './articles.controller';


export const adminArticlesRouter = Router();

adminArticlesRouter.get('/', listAdminHandler);
adminArticlesRouter.get('/:id', showAdminHandler);
adminArticlesRouter.post('/', validateBody(articleInputSchema), createHandler);
adminArticlesRouter.put('/:id', validateBody(articleUpdateSchema), updateHandler);
adminArticlesRouter.delete('/:id', deleteHandler);