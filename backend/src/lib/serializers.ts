import type { User } from '@prisma/client';

export function toPublicUser(user: User) {
  const { password, passwordResetTokenHash, passwordResetExpiresAt, ...publicUser } = user;

  return publicUser;
}
