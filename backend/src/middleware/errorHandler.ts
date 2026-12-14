import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '@/lib/AppError';
import { env } from '@/config/env';

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.path}` });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err instanceof ZodError) {
    const errors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_';
      errors[key] = [...(errors[key] ?? []), issue.message];
    }
    return res.status(422).json({ message: 'Données invalides.', errors });
  }

  // Doublon : message fixe. meta.target est le nom d'un index interne, il reste côté journaux.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(422).json({ message: 'Cette valeur est déjà utilisée.' });
  }

  // Clé étrangère inexistante (ex. serviceId/therapistId inconnu) : erreur du client, pas du serveur.
  // Le nom de la contrainte reste côté journaux.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
    return res.status(422).json({ message: 'Une ressource référencée est introuvable.' });
  }

  // Ne jamais renvoyer le détail d'une erreur inattendue au client (fuite d'infos internes) :
  // il reste dans les journaux. Seul DEBUG_ERRORS=true l'expose, et jamais en production.
  console.error(err);
  const exposeDetail = env.DEBUG_ERRORS && env.NODE_ENV !== 'production';
  const message = exposeDetail ? String((err as Error)?.message ?? err) : 'Erreur interne.';
  res.status(500).json({ message });
}
