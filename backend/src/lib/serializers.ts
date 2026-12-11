import type { User } from '@prisma/client';

export function toPublicUser(user: User) {
  const { password, passwordResetTokenHash, passwordResetExpiresAt, tokenVersion, ...publicUser } = user;

  return publicUser;
}
