import type { NextFunction, Request, Response } from 'express';
import { env } from '@/config/env';
import { AppError } from '@/lib/AppError';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Une seule origine exacte (schéma + hôte + port) : celle du frontend, la même que pour CORS.
const ALLOWED_ORIGIN = new URL(env.FRONTEND_URL).origin;

function originOf(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null; // « null » (origine opaque) ou valeur invalide : jamais autorisée
  }
}

/**
 * Défense CSRF des écritures : un navigateur envoie toujours Origin (ou à défaut Referer / Sec-Fetch-Site) sur
 * une requête qui modifie l'état. Si l'une de ces en-têtes désigne autre chose que le frontend, la requête est
 * refusée AVANT d'atteindre la route. Les clients hors navigateur (curl, scripts) n'envoient aucun de ces
 * en-têtes et ne sont pas un vecteur CSRF : sans cookie volé par ailleurs, ils n'ont aucun privilège ambiant.
 * Complète SameSite=Lax, ne le remplace pas.
 */
export function originGuard(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.header('Origin');
  if (origin !== undefined) {
    return originOf(origin) === ALLOWED_ORIGIN ? next() : next(AppError.forbidden());
  }

  const referer = req.header('Referer');
  if (referer !== undefined) {
    return originOf(referer) === ALLOWED_ORIGIN ? next() : next(AppError.forbidden());
  }

  if (req.header('Sec-Fetch-Site') === 'cross-site') return next(AppError.forbidden());

  next();
}
