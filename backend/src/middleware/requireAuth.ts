import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { AUTH_COOKIE_NAME } from '@/lib/cookies';

// Le jeton ne voyage que dans le cookie HttpOnly : l'en-tête Authorization n'est volontairement pas accepté
// (un jeton lisible par le JavaScript de la page serait exfiltrable par XSS).
function extractToken(req: Request): string | null {
  return req.cookies?.[AUTH_COOKIE_NAME] || null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);

  if (!token) {
    return next(AppError.unauthorized());
  }

  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    // tokenVersion différent : le token a été émis avant un changement de mot de passe.
    // Compte désactivé : ses sessions existantes sont refusées immédiatement.
    if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
      return next(AppError.unauthorized());
    }

    req.user = user;
    next();
  } catch {
    next(AppError.unauthorized());
  }
}
