import type { Response } from 'express';
import { env } from '@/config/env';

export const AUTH_COOKIE_NAME = 'token';

// À faire correspondre approximativement à JWT_EXPIRES_IN (7d par défaut) — un léger
// désalignement est sans risque, le JWT lui-même reste vérifié indépendamment à chaque requête.
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });
}
