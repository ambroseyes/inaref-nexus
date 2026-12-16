import type { Request, Response } from 'express';
import * as authService from './auth.service';
import { toPublicUser } from '@/lib/serializers';
import { setAuthCookie, clearAuthCookie } from '@/lib/cookies';

export async function loginHandler(req: Request, res: Response) {
  const { user, token } = await authService.login(req.body);

  // Le jeton n'est jamais dans le corps de la réponse : seul le cookie HttpOnly le porte (illisible par le JS).
  setAuthCookie(res, token);
  res.json({ user: toPublicUser(user) });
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
