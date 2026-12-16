import type { User } from '@prisma/client';

export function toPublicUser(user: User) {
  const {
    password,
    passwordResetTokenHash,
    passwordResetExpiresAt,
    tokenVersion,
    mfaSecretEnc,
    mfaEnabledAt,
    mfaLastStep,
    mfaFailedAttempts,
    mfaLockedUntil,
    ...publicUser
  } = user;

  // Du MFA, seul l'état (activé ou non) sort : jamais le secret chiffré, le pas TOTP ni les compteurs de verrouillage.
  return { ...publicUser, mfaEnabled: mfaEnabledAt !== null };
}
