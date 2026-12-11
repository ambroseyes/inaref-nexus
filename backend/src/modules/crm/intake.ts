import type { Contact, InboundRequest, Prisma, RequestKind } from '@prisma/client';
import { env } from '@/config/env';
import { prisma } from '@/lib/prisma';
import { sendInboundRequestNotification } from '@/notifications/mailer';

export interface IntakeInput {
  kind: RequestKind;
  name: string;
  email?: string | null;
  phone?: string | null;
  source: string;
  category?: string | null;
  subject?: string | null;
  message?: string | null;
  appointmentId?: string | null;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Fiche existante (même email, non archivée) ou, à défaut d'email, même téléphone ET même nom ; sinon null.
 * Le nom est exigé avec le téléphone : sans cela, un visiteur pourrait rattacher ses demandes à la fiche d'un tiers.
 */
async function findExistingContact(tx: Prisma.TransactionClient, name: string, email?: string | null, phone?: string | null) {
  if (email) return tx.contact.findFirst({ where: { email, archivedAt: null }, orderBy: { createdAt: 'asc' } });
  if (phone) return tx.contact.findFirst({ where: { phone, name, archivedAt: null }, orderBy: { createdAt: 'asc' } });

  return null;
}

/**
 * Enregistre une demande publique : fiche contact (réutilisée si elle existe, jamais fusionnée) + demande.
 * Tout se passe dans la transaction passée en paramètre : si elle échoue, rien n'est à moitié écrit.
 */
export async function recordInbound(
  tx: Prisma.TransactionClient,
  input: IntakeInput,
): Promise<{ request: InboundRequest; contact: Contact }> {
  const email = input.email ? normalizeEmail(input.email) : null;
  const phone = input.phone?.trim() || null;

  const contact =
    (await findExistingContact(tx, input.name.trim(), email, phone)) ??
    (await tx.contact.create({ data: { name: input.name.trim(), email, phone, source: input.source } }));

  const request = await tx.inboundRequest.create({
    data: {
      kind: input.kind,
      category: input.category ?? null,
      subject: input.subject ?? null,
      message: input.message ?? null,
      appointmentId: input.appointmentId ?? null,
      contactId: contact.id,
    },
  });

  return { request, contact };
}

/** Enregistre puis notifie. L'échec de l'email ne remet jamais en cause la demande, déjà enregistrée. */
export async function submitInbound(input: IntakeInput): Promise<InboundRequest> {
  const { request } = await prisma.$transaction((tx) => recordInbound(tx, input));
  await notifyTeam(input);

  return request;
}

export async function notifyTeam(input: IntakeInput): Promise<void> {
  if (!env.NOTIFY_EMAIL) return;

  try {
    await sendInboundRequestNotification(env.NOTIFY_EMAIL, input);
  } catch (error) {
    console.error('Notification de demande entrante non envoyée :', error);
  }
}
