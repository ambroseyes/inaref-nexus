import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import type { Role, User } from '@prisma/client';

let counter = 0;

export async function createUser(overrides: Partial<{ email: string; password: string; role: Role; name: string; isActive: boolean }> = {}): Promise<User & { plainPassword: string }> {
  counter += 1;
  const plainPassword = overrides.password ?? 'password123';

  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? `Test User ${counter}`,
      email: overrides.email ?? `user${counter}@inaref-test.com`,
      password: await hashPassword(plainPassword),
      role: overrides.role ?? 'user',
      isActive: overrides.isActive ?? true,
    },
  });

  return { ...user, plainPassword };
}

export function createAdmin(overrides: Partial<{ email: string; password: string; name: string }> = {}) {
  return createUser({ ...overrides, role: 'admin' });
}
