import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import { env } from '@/config/env';

export const AUTH_COOKIE_NAME = 'token';

// Durée de vie du cookie = expiration réelle du jeton (lue dans le jeton lui-même), jamais plus longue.
function cookieMaxAgeMs(token: string): number {
  const payload = jwt.decode(token);
  const exp = payload && typeof payload === 'object' ? payload.exp : undefined;

  return exp ? Math.max(0, exp * 1000 - Date.now()) : 0;
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: cookieMaxAgeMs(token),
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
