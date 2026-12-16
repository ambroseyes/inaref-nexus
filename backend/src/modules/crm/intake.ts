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
 * Enregistre une demande publique : une NOUVELLE fiche contact + la demande.
 * Un courriel ou un téléphone déclaré par un visiteur n'est pas vérifié : s'en servir pour retrouver une fiche
 * existante permettrait de greffer des demandes sur le dossier d'un tiers (et de lui faire apparaître du contenu
 * choisi par un inconnu). Les doublons sont signalés au personnel (`findDuplicates`) qui rapproche à la main
 * (PATCH /api/admin/requests/:id { contactId }, audité). Tout se passe dans la transaction passée en paramètre.
 */
export async function recordInbound(
  tx: Prisma.TransactionClient,
  input: IntakeInput,
): Promise<{ request: InboundRequest; contact: Contact }> {
  const email = input.email ? normalizeEmail(input.email) : null;
  const phone = input.phone?.trim() || null;

  const contact = await tx.contact.create({ data: { name: input.name.trim(), email, phone, source: input.source } });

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

/** Enregistre puis notifie en arrière-plan. L'échec de l'email ne remet jamais en cause la demande, déjà enregistrée. */
export async function submitInbound(input: IntakeInput): Promise<InboundRequest> {
  const { request } = await prisma.$transaction((tx) => recordInbound(tx, input));
  notifyTeam(input);

  return request;
}

/**
 * Envoie l'alerte sans la faire attendre au visiteur (délais SMTP jusqu'à 8 s par étape).
 * Rien n'est attendu ni propagé : toute erreur, y compris synchrone, est journalisée avec son contexte.
 * Minimisation : seul le TYPE de demande part par courriel. Nom, courriel, téléphone, message et motif
 * (potentiellement médical) restent dans le back-office, derrière l'authentification.
 */
export function notifyTeam(input: IntakeInput): void {
  const recipient = env.NOTIFY_EMAIL;
  if (!recipient) return;

  Promise.resolve()
    .then(() => sendInboundRequestNotification(recipient, { kind: input.kind }))
    .catch((error: unknown) => {
      console.error(`Notification de demande entrante non envoyée (kind=${input.kind}, source=${input.source}) :`, error);
    });
}
