import type { Prisma, User } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { recordAudit } from '@/lib/audit';
import { buildMeta } from '@/lib/pagination';
import { crmScopeFor, hasPermission } from '@/lib/permissions';
import type { ListRequestsQuery, UpdateRequestInput } from './requests.validation';

const WITH_CONTACT = { contact: { select: { id: true, name: true, email: true, phone: true, type: true } } } as const;

/** Un collaborateur (crm:own) n'atteint que les demandes qui lui sont assignées ; sans droit CRM, rien. */
function scopeWhere(actor: User): Prisma.InboundRequestWhereInput {
  const scope = crmScopeFor(actor.role);
  if (scope === 'all') return {};
  if (scope === 'own') return { assignedToId: actor.id };
  throw AppError.forbidden();
}

export async function listRequests(actor: User, { page, perPage, status, kind, assignedToId }: ListRequestsQuery) {
  const scope = scopeWhere(actor);
  const foreignFilter = assignedToId !== undefined && scope.assignedToId !== undefined && assignedToId !== scope.assignedToId;
  const where: Prisma.InboundRequestWhereInput = {
    ...(status ? { status } : {}),
    ...(kind ? { kind } : {}),
    ...(assignedToId ? { assignedToId } : {}),
    ...scope,
    // Filtre sur un autre collaborateur depuis un périmètre restreint : aucune ligne, jamais celles des autres.
    ...(foreignFilter ? { id: { in: [] } } : {}),
  };

  const [total, data] = await Promise.all([
    prisma.inboundRequest.count({ where }),
    prisma.inboundRequest.findMany({ where, include: WITH_CONTACT, orderBy: { createdAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
  ]);

  return { data, meta: buildMeta(total, page, perPage) };
}

async function assertAssignable(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive || user.role === 'user') {
    throw AppError.validation({ assignedToId: ['Collaborateur invalide.'] });
  }
}

export async function updateRequest(actor: User, id: string, input: UpdateRequestInput) {
  const existing = await prisma.inboundRequest.findFirst({ where: { id, ...scopeWhere(actor) } });
  if (!existing) throw AppError.notFound('Demande introuvable.');

  const assigns = input.assignedToId !== undefined && input.assignedToId !== existing.assignedToId;
  if (assigns && !hasPermission(actor.role, 'crm:assign')) throw AppError.forbidden();
  if (assigns && input.assignedToId) await assertAssignable(input.assignedToId);
  const contactScope = crmScopeFor(actor.role) === 'own' ? { ownerId: actor.id } : {};
  if (input.contactId && !(await prisma.contact.findFirst({ where: { id: input.contactId, ...contactScope } }))) {
    throw AppError.validation({ contactId: ['Contact introuvable.'] });
  }

  const statusChanges = input.status !== undefined && input.status !== existing.status;
  const updated = await prisma.inboundRequest.update({
    where: { id },
    data: {
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.assignedToId !== undefined ? { assignedToId: input.assignedToId } : {}),
      ...(input.contactId ? { contactId: input.contactId } : {}),
      ...(statusChanges ? { handledAt: input.status === 'processed' ? new Date() : null } : {}),
    },
    include: WITH_CONTACT,
  });

  if (statusChanges) {
    await recordAudit({ userId: actor.id, action: 'request.status_change', entity: 'request', entityId: id, meta: { from: existing.status, to: input.status! } });
  }
  if (assigns) {
    await recordAudit({ userId: actor.id, action: 'request.assign', entity: 'request', entityId: id, meta: { to: input.assignedToId ?? null } });
  }
  if (input.contactId && input.contactId !== existing.contactId) {
    await recordAudit({ userId: actor.id, action: 'request.link_contact', entity: 'request', entityId: id, meta: { contactId: input.contactId } });
  }

  return updated;
}
