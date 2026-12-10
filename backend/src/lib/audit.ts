import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface AuditEntry {
  userId: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  /** Détails non sensibles uniquement : jamais de mot de passe, jeton ou contenu de message. */
  meta?: Prisma.InputJsonValue;
}

/** Trace une opération sensible. Une erreur d'écriture remonte : on ne perd pas la trace en silence. */
export async function recordAudit(entry: AuditEntry): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: entry.userId,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId ?? null,
      meta: entry.meta,
    },
  });
}
