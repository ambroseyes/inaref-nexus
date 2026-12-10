import { Prisma, type User } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { hashPassword } from '@/lib/password';
import { recordAudit } from '@/lib/audit';
import { buildMeta } from '@/lib/pagination';
import type { CreateUserInput, ListUsersQuery, UpdateUserInput } from './users.validation';

export async function listUsers({ page, perPage, q, role }: ListUsersQuery) {
  const where: Prisma.UserWhereInput = {
    role: role ?? { not: 'user' },
    ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}),
  };

  const [total, data] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
  ]);

  return { data, meta: buildMeta(total, page, perPage) };
}

export async function createUser(actor: User, input: CreateUserInput): Promise<User> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw AppError.validation({ email: ['Cet email est déjà utilisé.'] });
  }

  const created = await prisma.user.create({
    data: { name: input.name, email: input.email, role: input.role, password: await hashPassword(input.password) },
  });
  await recordAudit({ userId: actor.id, action: 'user.create', entity: 'user', entityId: created.id, meta: { role: created.role } });

  return created;
}

export async function updateUser(actor: User, id: string, input: UpdateUserInput): Promise<User> {
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.role === 'user') {
    throw AppError.notFound('Compte introuvable.');
  }

  const roleChanges = input.role !== undefined && input.role !== target.role;
  const deactivates = input.isActive === false && target.isActive;
  if (target.id === actor.id && (roleChanges || deactivates)) {
    throw new AppError(409, 'Vous ne pouvez pas modifier votre propre rôle ni désactiver votre propre compte.');
  }
  if ((roleChanges && target.role === 'admin') || (deactivates && target.role === 'admin')) {
    const otherAdmins = await prisma.user.count({ where: { role: 'admin', isActive: true, id: { not: target.id } } });
    if (otherAdmins === 0) {
      throw new AppError(409, 'Il doit rester au moins un administrateur actif.');
    }
  }

  const data: Prisma.UserUpdateInput = { name: input.name, role: input.role, isActive: input.isActive };
  // Désactivation ou changement de rôle : on révoque les sessions en cours.
  if (deactivates || roleChanges) {
    data.tokenVersion = { increment: 1 };
  }
  const updated = await prisma.user.update({ where: { id }, data });

  if (roleChanges) {
    await recordAudit({ userId: actor.id, action: 'user.role_change', entity: 'user', entityId: id, meta: { from: target.role, to: input.role! } });
  }
  if (deactivates) {
    await recordAudit({ userId: actor.id, action: 'user.deactivate', entity: 'user', entityId: id });
  }
  if (input.isActive === true && !target.isActive) {
    await recordAudit({ userId: actor.id, action: 'user.activate', entity: 'user', entityId: id });
  }

  return updated;
}
