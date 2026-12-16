import type { Contact, Prisma, User } from '@prisma/client';
import { crmScopeFor } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { recordAudit } from '@/lib/audit';
import { buildMeta } from '@/lib/pagination';
import type { CreateContactInput, ListContactsQuery, UpdateContactInput } from './contacts.validation';

/** Filtre de périmètre : un collaborateur (crm:own) n'atteint que ses fiches ; sans droit CRM, rien. */
function scopeWhere(actor: User): Prisma.ContactWhereInput {
  const scope = crmScopeFor(actor.role);
  if (scope === 'all') return {};
  if (scope === 'own') return { ownerId: actor.id };
  throw AppError.forbidden();
}

export async function listContacts(actor: User, { page, perPage, q, type, archived }: ListContactsQuery) {
  const where: Prisma.ContactWhereInput = {
    ...scopeWhere(actor),
    archivedAt: archived ? { not: null } : null,
    ...(type ? { type } : {}),
    ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { organization: { contains: q } }, { phone: { contains: q } }] } : {}),
  };

  const [total, data] = await Promise.all([
    prisma.contact.count({ where }),
    prisma.contact.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
  ]);

  return { data, meta: buildMeta(total, page, perPage) };
}

/** Autres fiches partageant le même email : signalées, jamais fusionnées automatiquement. */
export function findDuplicates(actor: User, contact: Pick<Contact, 'id' | 'email'>) {
  if (!contact.email) return Promise.resolve([]);

  // Les doublons hors périmètre ne sont pas révélés.
  return prisma.contact.findMany({ where: { ...scopeWhere(actor), email: contact.email, id: { not: contact.id } }, orderBy: { createdAt: 'asc' } });
}

export async function getContact(actor: User, id: string) {
  const contact = await prisma.contact.findFirst({
    where: { id, ...scopeWhere(actor) },
    include: { requests: { orderBy: { createdAt: 'desc' }, take: 50 } },
  });
  if (!contact) throw AppError.notFound('Contact introuvable.');

  return { contact, duplicates: await findDuplicates(actor, contact) };
}

async function assertOwnerExists(ownerId?: string | null) {
  if (!ownerId) return;
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner || owner.role === 'user' || !owner.isActive) {
    throw AppError.validation({ ownerId: ['Responsable invalide.'] });
  }
}

export async function createContact(actor: User, input: CreateContactInput) {
  const ownsOnly = crmScopeFor(actor.role) === 'own';
  const requestedOwnerId = ownsOnly ? actor.id : input.ownerId;
  await assertOwnerExists(requestedOwnerId);
  const { ownerId: _ignored, ...fields } = input;
  const contact = await prisma.contact.create({ data: { ...fields, ownerId: requestedOwnerId ?? null, source: 'manual' } });
  await recordAudit({ userId: actor.id, action: 'contact.create', entity: 'contact', entityId: contact.id });

  return { contact, duplicateIds: (await findDuplicates(actor, contact)).map((d) => d.id) };
}

export async function updateContact(actor: User, id: string, input: UpdateContactInput) {
  const existing = await prisma.contact.findFirst({ where: { id, ...scopeWhere(actor) } });
  if (!existing) throw AppError.notFound('Contact introuvable.');
  // Un collaborateur ne réattribue pas ses fiches (ni ne les rend orphelines).
  if (crmScopeFor(actor.role) === 'own' && input.ownerId !== undefined && input.ownerId !== actor.id) throw AppError.forbidden();
  await assertOwnerExists(input.ownerId);

  const { archived, ownerId, ...fields } = input;
  const contact = await prisma.contact.update({
    where: { id },
    data: {
      ...fields,
      ...(ownerId !== undefined ? { ownerId } : {}),
      ...(archived === undefined ? {} : { archivedAt: archived ? new Date() : null }),
    },
  });

  await recordAudit({ userId: actor.id, action: archived === undefined ? 'contact.update' : archived ? 'contact.archive' : 'contact.restore', entity: 'contact', entityId: id });

  return { contact, duplicateIds: (await findDuplicates(actor, contact)).map((d) => d.id) };
}
