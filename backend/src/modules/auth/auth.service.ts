import { prisma } from '@/lib/prisma';
import { hashPassword, verifyAgainstDummy, verifyPassword } from '@/lib/password';
import { signToken } from '@/lib/jwt';
import { env } from '@/config/env';
import { signChallenge } from '@/lib/mfaChallenge';
import { generatePasswordResetToken, hashResetToken } from '@/lib/resetToken';
import { AppError } from '@/lib/AppError';
import { isStaffRole } from '@/lib/permissions';
import { recordAudit } from '@/lib/audit';
import { sendResetPasswordEmail } from '@/notifications/mailer';
import type { User } from '@prisma/client';
import type { ForgotPasswordInput, LoginInput, ResetPasswordInput } from './auth.validation';

const GENERIC_LOGIN_ERROR = { email: ['Identifiants incorrects.'] };

/**
 * Résultat de l'étape « mot de passe ». Une session (`session`) n'est délivrée que si aucun second facteur n'est dû ;
 * sinon un défi de 5 minutes (jamais utilisable comme session) permet d'enchaîner sur /api/auth/mfa/*.
 */
export type LoginResult =
  | { kind: 'session'; user: User; token: string }
  | { kind: 'mfa_required'; challenge: string }
  | { kind: 'mfa_enrollment_required'; challenge: string };

export async function login({ email, password }: LoginInput): Promise<LoginResult> {
  const user = await prisma.user.findUnique({ where: { email } });

  // Seul un compte actif de l'équipe (rôle avec permissions) peut se connecter (back-office uniquement). Message générique
  // dans tous les cas d'échec pour ne pas révéler si l'email existe ou n'est pas admin.
  // Un seul bcrypt dans tous les cas (vrai hash, ou faux hash si le compte n'existe pas) : le temps de
  // réponse ne distingue pas un email inconnu d'un mauvais mot de passe.
  const passwordOk = user ? await verifyPassword(password, user.password) : await verifyAgainstDummy(password);

  if (!user || !passwordOk || !user.isActive || !isStaffRole(user.role)) {
    throw AppError.validation(GENERIC_LOGIN_ERROR);
  }

  const challengeBase = { sub: user.id, tokenVersion: user.tokenVersion };
  if (user.mfaEnabledAt) return { kind: 'mfa_required', challenge: signChallenge({ ...challengeBase, purpose: 'mfa' }) };
  if (env.MFA_REQUIRED_FOR_STAFF) return { kind: 'mfa_enrollment_required', challenge: signChallenge({ ...challengeBase, purpose: 'mfa-enroll' }) };

  const token = signToken({ sub: user.id, tokenVersion: user.tokenVersion });
  await recordAudit({ userId: user.id, action: 'auth.login', entity: 'user', entityId: user.id });

  return { kind: 'session', user, token };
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

  const { token, tokenHash, expiresAt } = generatePasswordResetToken();

  // Même travail en base que le compte existe ou non (sinon l'écriture en plus trahit l'existence du compte) ;
  // l'envoi de l'email, lent et variable, n'est pas attendu. Réponse générique côté controller.
  await prisma.user.updateMany({
    where: { id: user?.id ?? '' },
    data: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    },
  });

  // Tracé dans les deux cas (compte inconnu : sans userId) pour garder le même travail et ne rien révéler.
  // Ni l'email saisi ni le jeton ne sont écrits dans l'audit.
  await recordAudit({
    userId: user?.id ?? null,
    action: 'auth.password_reset_requested',
    entity: 'user',
    entityId: user?.id ?? null,
  });

  if (user) {
    Promise.resolve()
      .then(() => sendResetPasswordEmail(user.email, token))
      .catch((error) => {
        console.error("Échec de l'envoi de l'email de réinitialisation", error);
      });
  }
}

export async function resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
  const tokenHash = hashResetToken(token);

  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() },
      isActive: true, // un compte désactivé ne peut pas se réactiver via un lien de réinitialisation
    },
  });

  if (!user) {
    throw AppError.validation({ token: ['Ce lien de réinitialisation est invalide ou a expiré.'] });
  }

  const passwordHash = await hashPassword(password);

  // Mot de passe et audit dans la même transaction : si la trace échoue, le changement est annulé
  // (le lien reste valable) au lieu de répondre en erreur alors que le mot de passe a déjà changé.
  await prisma.$transaction(async (tx) => {
    // Conditionné au jeton encore valide : deux requêtes simultanées avec le même lien ne peuvent pas réussir toutes les deux
    // (la seconde attend le verrou de la première, ne retrouve plus le jeton et échoue ; la transaction est alors annulée).
    const { count } = await tx.user.updateMany({
      where: { id: user.id, passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { gt: new Date() }, isActive: true },
      data: {
        password: passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        tokenVersion: { increment: 1 }, // Révoque toutes les sessions existantes.
      },
    });
    if (count !== 1) throw AppError.validation({ token: ['Ce lien de réinitialisation est invalide ou a expiré.'] });

    await recordAudit({ userId: user.id, action: 'auth.password_reset', entity: 'user', entityId: user.id }, tx);
  });
}
