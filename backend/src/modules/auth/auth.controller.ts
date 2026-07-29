import type { Request, Response } from 'express';
import * as authService from './auth.service';
import { toPublicUser } from '@/lib/serializers';
import { setAuthCookie, clearAuthCookie } from '@/lib/cookies';

export async function loginHandler(req: Request, res: Response) {
  const { user, token } = await authService.login(req.body);

  setAuthCookie(res, token);
  // Le token reste aussi dans le body pour un usage hors navigateur (Postman, scripts) —
  // le frontend web, lui, s'appuie uniquement sur le cookie httpOnly.
  res.json({ user: toPublicUser(user), token });
}

export async function meHandler(req: Request, res: Response) {
  res.json({ user: toPublicUser(req.user!) });
}

export async function logoutHandler(req: Request, res: Response) {
  await authService.logout(req.user!);
  clearAuthCookie(res);

  res.status(204).send();
}

export async function forgotPasswordHandler(req: Request, res: Response) {
  await authService.forgotPassword(req.body);

  res.json({ message: 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.' });
}

export async function resetPasswordHandler(req: Request, res: Response) {
  await authService.resetPassword(req.body);

  res.json({ message: 'Mot de passe réinitialisé.' });
}
