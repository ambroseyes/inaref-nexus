import type { NextFunction, Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { isStaffRole } from '@/lib/permissions';
import { verifyChallenge } from '@/lib/mfaChallenge';
import { requireAuth } from '@/middleware/requireAuth';

/**
 * Enrôlement MFA : session ouverte, OU défi d'enrôlement (`challenge` dans le corps) quand la MFA est obligatoire et
 * que le compte n'a pas encore de facteur. Dans ce second cas, `res.locals.mfaEnrollment` vaut true : le défi
 * ne donne accès qu'à l'enrôlement, jamais au reste de l'API.
 */
export async function requireSessionOrEnrollment(req: Request, res: Response, next: NextFunction) {
  const challenge: unknown = req.body?.challenge;
  if (typeof challenge !== 'string') return requireAuth(req, res, next);

  try {
    const payload = verifyChallenge(challenge, 'mfa-enroll');
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive || !isStaffRole(user.role) || user.tokenVersion !== payload.tokenVersion) {
      return next(AppError.unauthorized());
    }

    req.user = user;
    res.locals.mfaEnrollment = true;
    next();
  } catch (error) {
    next(error);
  }
}
