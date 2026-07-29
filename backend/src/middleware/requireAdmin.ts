import type { NextFunction, Request, Response } from 'express';
import { AppError } from '@/lib/AppError';

/**
 * Fail-closed : à utiliser après `requireAuth`. Refuse tant que le rôle admin
 * n'est pas explicitement vérifié — jamais de confiance dans un flag client.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return next(AppError.forbidden());
  }

  next();
}
