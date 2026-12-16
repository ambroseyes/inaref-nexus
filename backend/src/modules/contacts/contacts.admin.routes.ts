import { Router } from 'express';
import type { Request, Response } from 'express';
import { validateBody, validateQuery } from '@/middleware/validate';
import * as service from './contacts.service';
import { createContactSchema, listContactsQuerySchema, updateContactSchema, type ListContactsQuery } from './contacts.validation';

export const adminContactsRouter = Router();

adminContactsRouter.get('/', validateQuery(listContactsQuerySchema), async (req: Request, res: Response) => {
  res.json(await service.listContacts(req.user!, req.query as unknown as ListContactsQuery));
});

adminContactsRouter.get('/:id', async (req: Request, res: Response) => {
  res.json(await service.getContact(req.user!, String(req.params.id)));
});

adminContactsRouter.post('/', validateBody(createContactSchema), async (req: Request, res: Response) => {
  const { contact, duplicateIds } = await service.createContact(req.user!, req.body);
  res.status(201).json({ contact: { ...contact, duplicateIds } });
});

adminContactsRouter.patch('/:id', validateBody(updateContactSchema), async (req: Request, res: Response) => {
  const { contact, duplicateIds } = await service.updateContact(req.user!, String(req.params.id), req.body);
  res.json({ contact: { ...contact, duplicateIds } });
});
