import { signToken } from '@/lib/jwt';
import { AUTH_COOKIE_NAME } from '@/lib/cookies';
import type { Role } from '@prisma/client';
import { createUser } from './factories';

/** Cookie de session valide pour un utilisateur (évite la limite de débit du login dans les tests). */
export function sessionCookie(user: { id: string; tokenVersion: number }): string {
  return `${AUTH_COOKIE_NAME}=${signToken({ sub: user.id, tokenVersion: user.tokenVersion })}`;
}

export async function userWithSession(role: Role, overrides: { email?: string; isActive?: boolean } = {}) {
  const user = await createUser({ role, ...overrides });
  return { user, cookie: sessionCookie(user) };
}
