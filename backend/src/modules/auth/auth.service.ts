import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/password';
import { signToken } from '@/lib/jwt';
import { generatePasswordResetToken, hashResetToken } from '@/lib/resetToken';
import { AppError } from '@/lib/AppError';
import { sendResetPasswordEmail } from '@/notifications/mailer';
import type { User } from '@prisma/client';
import type { ForgotPasswordInput, LoginInput, ResetPasswordInput } from './auth.validation';

const GENERIC_LOGIN_ERROR = { email: ['Identifiants incorrects.'] };

export async function login({ email, password }: LoginInput): Promise<{ user: User; token: string }> {
  const user = await prisma.user.findUnique({ where: { email } });

  // Seul un compte admin peut se connecter (back-office uniquement). Message générique
  // dans tous les cas d'échec pour ne pas révéler si l'email existe ou n'est pas admin.
  if (!user || !(await verifyPassword(password, user.password)) || user.role !== 'admin') {
    throw AppError.validation(GENERIC_LOGIN_ERROR);
  }

  const token = signToken({ sub: user.id, tokenVersion: user.tokenVersion });

  return { user, token };
}

/**
 * Invalide toutes les sessions de l'utilisateur (le JWT est stateless : sans blocklist de
 * tokens individuels, la façon la plus simple de révoquer "le" token courant est de bumper
 * la version, ce qui invalide aussi les autres sessions actives — acceptable pour un
 * back-office à usage admin unique).
 */
export async function logout(user: User): Promise<void> {
  await prisma.user.update({
    where: { id: user.id },
    data: { tokenVersion: { increment: 1 } },
  });
}

export async function forgotPassword({ email }: ForgotPasswordInput): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // Ne pas révéler si le compte existe : pas d'erreur, pas d'email, réponse générique côté controller.
    return;
  }

  const { token, tokenHash, expiresAt } = generatePasswordResetToken();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    },
  });

  await sendResetPasswordEmail(user.email, token);
}

export async function resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
  const tokenHash = hashResetToken(token);

  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    throw AppError.validation({ token: ['Ce lien de réinitialisation est invalide ou a expiré.'] });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await hashPassword(password),
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      tokenVersion: { increment: 1 }, // Révoque toutes les sessions existantes.
    },
  });
}
