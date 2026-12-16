import type { Request, Response } from 'express';
import { toPublicUser } from '@/lib/serializers';
import * as usersService from './users.service';
import * as mfaService from '@/modules/auth/mfa.service';
import type { ListUsersQuery } from './users.validation';

export async function listHandler(req: Request, res: Response) {
  const { data, meta } = await usersService.listUsers(req.query as unknown as ListUsersQuery);
  res.json({ data: data.map(toPublicUser), meta });
}

export async function createHandler(req: Request, res: Response) {
  const user = await usersService.createUser(req.user!, req.body);
  res.status(201).json({ user: toPublicUser(user) });
}

export async function updateHandler(req: Request, res: Response) {
  const user = await usersService.updateUser(req.user!, String(req.params.id), req.body);
  res.json({ user: toPublicUser(user) });
}

export async function resetMfaHandler(req: Request, res: Response) {
  await mfaService.adminReset(req.user!, String(req.params.id));
  res.status(204).send();
}
