import { Router } from 'express';
import type { Request, Response } from 'express';
import { validateBody, validateQuery } from '@/middleware/validate';
import * as service from './requests.service';
import { listRequestsQuerySchema, updateRequestSchema, type ListRequestsQuery } from './requests.validation';

export const adminRequestsRouter = Router();

adminRequestsRouter.get('/', validateQuery(listRequestsQuerySchema), async (req: Request, res: Response) => {
  res.json(await service.listRequests(req.user!, req.query as unknown as ListRequestsQuery));
});

adminRequestsRouter.patch('/:id', validateBody(updateRequestSchema), async (req: Request, res: Response) => {
  res.json({ request: await service.updateRequest(req.user!, String(req.params.id), req.body) });
});
