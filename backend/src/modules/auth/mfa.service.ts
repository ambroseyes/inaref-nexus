import { randomInt } from 'node:crypto';
import * as OTPAuth from 'otpauth';
import type { User } from '@prisma/client';
import { env } from '@/config/env';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { recordAudit } from '@/lib/audit';
import { verifyPassword } from '@/lib/password';
import { isStaffRole } from '@/lib/permissions';
import { decryptSecret, encryptSecret, hashRecoveryCode } from '@/lib/mfaCrypto';
import { signToken } from '@/lib/jwt';
import { verifyChallenge } from '@/lib/mfaChallenge';

const TOTP_PERIOD_SECONDS = 30;
const TOTP_WINDOW_STEPS = 1; // tolère ±30 s de décalage d'horloge
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const RECOVERY_CODE_COUNT = 10;
// Sans 0/O/1/I : codes lisibles à la main. 16 caractères × 5 bits = 80 bits d'entropie.
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface SecondFactorInput {
  code?: string;
  recoveryCode?: string;
}

const WRONG_CODE = { code: ['Code incorrect.'] };

function totpFor(secretBase32: string, label = 'compte'): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: env.MFA_ISSUER,
    label,
    algorithm: 'SHA1',
    digits: 6,
    period: TOTP_PERIOD_SECONDS,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });
}

/** Pas TOTP du code s'il est valide (fenêtre ±1), sinon null. */
function matchingStep(secretBase32: string, code: string, now = Date.now()): number | null {
  const delta = totpFor(secretBase32).validate({ token: code, timestamp: now, window: TOTP_WINDOW_STEPS });

  return delta === null ? null : Math.floor(now / 1000 / TOTP_PERIOD_SECONDS) + delta;
}

function generateRecoveryCodes(): string[] {
  return Array.from({ length: RECOVERY_CODE_COUNT }, () => {
    const raw = Array.from({ length: 16 }, () => RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]).join('');

    return raw.match(/.{4}/g)!.join('-');
  });
}

function assertStaff(user: User): void {
  if (!isStaffRole(user.role)) throw AppError.forbidden();
}

async function freshUser(id: string): Promise<User> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || !user.isActive) throw AppError.unauthorized();

  return user;
}

/** Compte un échec (code, code de récupération ou mot de passe de confirmation) ; verrouille après le 5e. */
async function registerFailure(user: User): Promise<never> {
  const { mfaFailedAttempts } = await prisma.user.update({ where: { id: user.id }, data: { mfaFailedAttempts: { increment: 1 } } });

  if (mfaFailedAttempts >= MAX_FAILED_ATTEMPTS) {
    await prisma.user.update({ where: { id: user.id }, data: { mfaFailedAttempts: 0, mfaLockedUntil: new Date(Date.now() + LOCK_DURATION_MS) } });
    await recordAudit({ userId: user.id, action: 'auth.mfa_locked', entity: 'user', entityId: user.id });
  } else {
    await recordAudit({ userId: user.id, action: 'auth.mfa_failed', entity: 'user', entityId: user.id });
  }

  throw AppError.validation(WRONG_CODE);
}

function assertNotLocked(user: User): void {
  if (user.mfaLockedUntil && user.mfaLockedUntil.getTime() > Date.now()) {
    throw new AppError(429, 'Trop de tentatives. Réessayez plus tard.');
  }
}

/**
 * Consomme un second facteur : code TOTP (jamais deux fois le même pas) ou code de récupération (une seule fois).
 * Verrouillage du compte après 5 échecs consécutifs, y compris avec le bon code pendant le verrouillage.
 */
export async function consumeSecondFactor(userId: string, input: SecondFactorInput): Promise<'totp' | 'recovery'> {
  const user = await freshUser(userId);
  assertNotLocked(user);

  let method: 'totp' | 'recovery' | null = null;

  if (input.code && user.mfaSecretEnc && user.mfaEnabledAt) {
    const step = matchingStep(decryptSecret(user.mfaSecretEnc), input.code);
    if (step !== null) {
      // Atomique : deux requêtes simultanées avec le même code ne peuvent pas réussir toutes les deux.
      const { count } = await prisma.user.updateMany({
        where: { id: user.id, OR: [{ mfaLastStep: null }, { mfaLastStep: { lt: step } }] },
        data: { mfaLastStep: step },
      });
      if (count === 1) method = 'totp';
    }
  } else if (input.recoveryCode && user.mfaEnabledAt) {
    const { count } = await prisma.mfaRecoveryCode.updateMany({
      where: { userId: user.id, codeHash: hashRecoveryCode(input.recoveryCode), usedAt: null },
      data: { usedAt: new Date() },
    });
    if (count === 1) method = 'recovery';
  }

  if (!method) return registerFailure(user);

  await prisma.user.update({ where: { id: user.id }, data: { mfaFailedAttempts: 0, mfaLockedUntil: null } });
  if (method === 'recovery') await recordAudit({ userId: user.id, action: 'auth.mfa_recovery_used', entity: 'user', entityId: user.id });

  return method;
}

/** Seconde étape de la connexion : valide le défi (mot de passe déjà vérifié) puis le facteur ; renvoie la session. */
export async function verifyLogin(challenge: string, input: SecondFactorInput): Promise<{ user: User; token: string }> {
  const payload = verifyChallenge(challenge, 'mfa');
  const user = await freshUser(payload.sub).catch((error: unknown) => {
    // Compte absent ou désactivé : le défi n'est plus valable. Toute autre erreur (panne de base) remonte telle quelle.
    if (error instanceof AppError && error.statusCode === 401) {
      throw AppError.validation({ challenge: ['La connexion a expiré. Recommencez depuis le mot de passe.'] });
    }
    throw error;
  });
  if (!isStaffRole(user.role) || user.tokenVersion !== payload.tokenVersion || !user.mfaEnabledAt) {
    throw AppError.validation({ challenge: ['La connexion a expiré. Recommencez depuis le mot de passe.'] });
  }

  const method = await consumeSecondFactor(user.id, input);
  await recordAudit({ userId: user.id, action: 'auth.login', entity: 'user', entityId: user.id, meta: { mfa: method } });

  return { user, token: signToken({ sub: user.id, tokenVersion: user.tokenVersion }) };
}

/** Génère un secret en attente de confirmation (remplace un enrôlement abandonné). */
export async function startEnrollment(user: User): Promise<{ secret: string; otpauthUrl: string }> {
  assertStaff(user);
  if (user.mfaEnabledAt) throw new AppError(409, 'La double authentification est déjà activée.');

  const secret = new OTPAuth.Secret({ size: 20 }).base32;
  await prisma.user.update({ where: { id: user.id }, data: { mfaSecretEnc: encryptSecret(secret) } });

  return { secret, otpauthUrl: totpFor(secret, user.email).toString() };
}

async function replaceRecoveryCodes(userId: string): Promise<string[]> {
  const codes = generateRecoveryCodes();
  await prisma.$transaction([
    prisma.mfaRecoveryCode.deleteMany({ where: { userId } }),
    prisma.mfaRecoveryCode.createMany({ data: codes.map((code) => ({ userId, codeHash: hashRecoveryCode(code) })) }),
  ]);

  return codes;
}

/** Confirme l'enrôlement avec un premier code valide, active la MFA et remet les codes de récupération (une seule fois). */
export async function confirmEnrollment(user: User, code: string): Promise<{ recoveryCodes: string[]; user: User }> {
  assertStaff(user);
  const current = await freshUser(user.id);
  if (current.mfaEnabledAt) throw new AppError(409, 'La double authentification est déjà activée.');
  assertNotLocked(current);
  if (!current.mfaSecretEnc) throw AppError.validation({ code: ["Lancez d'abord l'enrôlement."] });

  const step = matchingStep(decryptSecret(current.mfaSecretEnc), code);
  if (step === null) return registerFailure(current);

  const updated = await prisma.user.update({
    where: { id: current.id },
    data: { mfaEnabledAt: new Date(), mfaLastStep: step, mfaFailedAttempts: 0, mfaLockedUntil: null },
  });
  const recoveryCodes = await replaceRecoveryCodes(current.id);
  await recordAudit({ userId: current.id, action: 'auth.mfa_enabled', entity: 'user', entityId: current.id });

  return { recoveryCodes, user: updated };
}

export async function regenerateRecoveryCodes(user: User, code: string): Promise<string[]> {
  assertStaff(user);
  if (!user.mfaEnabledAt) throw AppError.validation({ code: ["La double authentification n'est pas activée."] });
  await consumeSecondFactor(user.id, { code });
  const codes = await replaceRecoveryCodes(user.id);
  await recordAudit({ userId: user.id, action: 'auth.mfa_recovery_regenerated', entity: 'user', entityId: user.id });

  return codes;
}

async function clearMfa(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.mfaRecoveryCode.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        mfaSecretEnc: null,
        mfaEnabledAt: null,
        mfaLastStep: null,
        mfaFailedAttempts: 0,
        mfaLockedUntil: null,
        tokenVersion: { increment: 1 }, // révoque toutes les sessions
      },
    }),
  ]);
}

/** Désactivation par l'intéressé : mot de passe ET second facteur exigés ; interdite quand la MFA est obligatoire. */
export async function disable(user: User, password: string, input: SecondFactorInput): Promise<void> {
  assertStaff(user);
  if (env.MFA_REQUIRED_FOR_STAFF) throw AppError.forbidden();
  const current = await freshUser(user.id);
  if (!current.mfaEnabledAt) throw AppError.validation({ code: ["La double authentification n'est pas activée."] });
  assertNotLocked(current);

  if (!(await verifyPassword(password, current.password))) return registerFailure(current);
  await consumeSecondFactor(current.id, input);

  await clearMfa(current.id);
  await recordAudit({ userId: current.id, action: 'auth.mfa_disabled', entity: 'user', entityId: current.id });
}

/** Récupération contrôlée : un administrateur (users:manage) efface le facteur d'un collègue ; sessions révoquées, action auditée. */
export async function adminReset(actor: User, targetId: string): Promise<void> {
  if (actor.id === targetId) throw AppError.validation({ id: ['Pour votre propre compte, utilisez la désactivation de la double authentification.'] });
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw AppError.notFound('Utilisateur introuvable.');

  await clearMfa(target.id);
  await recordAudit({ userId: actor.id, action: 'user.mfa_reset', entity: 'user', entityId: target.id });
}
