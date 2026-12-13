import { randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { notifyTeam, recordInbound, type IntakeInput } from '@/modules/crm/intake';
import type { AppointmentStatus, Prisma } from '@prisma/client';

import type { CreateAppointmentInput, UpdateAppointmentStatusInput } from './appointments.validation';


/** Réponse factice (même forme qu'un rendez-vous créé) renvoyée aux robots ; rien n'est écrit en base. */
export function buildDecoyAppointment(input: CreateAppointmentInput) {
  const now = new Date();

  return {
    id: randomUUID(),
    patientName: input.patientName,
    patientPhone: input.patientPhone,
    patientEmail: input.patientEmail ?? null,
    civility: input.civility ?? null,
    service: input.service,
    serviceId: input.serviceId ?? null,
    therapistId: input.therapistId ?? null,
    preferredDate: input.preferredDate ? new Date(input.preferredDate) : null,
    preferredTimeSlot: input.preferredTimeSlot ?? null,
    notes: input.notes ?? null,
    status: 'pending' as const,
    createdAt: now,
    updatedAt: now,
  };
}

export async function createAppointment(input: CreateAppointmentInput) {
  // `website` est le piège à robots (déjà vérifié vide par la validation) : ce n'est pas une colonne.
  const { website: _website, ...data } = input;

  const intake: IntakeInput = {
    kind: 'appointment',
    name: data.patientName,
    email: data.patientEmail,
    phone: data.patientPhone,
    source: 'appointment',
    category: data.service,
    subject: `Rendez-vous : ${data.service}`,
    message: data.notes,
  };

  // Le rendez-vous et sa demande entrante sont enregistrés ensemble, ou pas du tout.
  const appointment = await prisma.$transaction(async (tx) => {
    const created = await tx.appointment.create({
      data: {
        ...data,
        // Prisma attend un vrai objet Date (ou une chaîne ISO complète avec l'heure) pour un
        // champ DateTime — une simple chaîne "2026-07-02" fait planter son parseur.
        preferredDate: data.preferredDate ? new Date(data.preferredDate) : undefined,
      } as Prisma.AppointmentUncheckedCreateInput,
    });
    await recordInbound(tx, { ...intake, appointmentId: created.id });

    return created;
  });
  await notifyTeam(intake);

  return appointment;
}

export async function getAppointment(id: string) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });

  if (!appointment) throw AppError.notFound('Rendezvous introuvable.');

  return appointment;
}
export function listAppointments(status?: string) {
  return prisma.appointment.findMany({
    where: {
      ...(status ? { status: status as AppointmentStatus } : {}),
    },
    // On ne renvoyait que serviceId/therapistId (des UUID bruts) — l'admin a besoin du
    // vrai nom du service et du médecin, pas juste de leur identifiant.
    include: { serviceRef: true, therapistRef: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
}


export  async function updateAppointmentStatus(id: string, data: UpdateAppointmentStatusInput) {
   await getAppointment(id); // 404 explicite si absent

  return prisma.appointment.update({ where: { id }, data });
}


