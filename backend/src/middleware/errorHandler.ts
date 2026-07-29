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

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(422).json({
      message: 'Cette valeur est déjà utilisée.',
      errors: { [String(err.meta?.target ?? 'champ')]: ['Déjà utilisé.'] },
    });
  }

  // Ne jamais renvoyer le détail d'une erreur inattendue au client (fuite d'infos internes).
  console.error(err);
  const message = env.NODE_ENV === 'production' ? 'Erreur interne.' : String((err as Error)?.message ?? err);
  res.status(500).json({ message });
}
