import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import type { AppointmentStatus, Prisma } from '@prisma/client';

import type { CreateAppointmentInput, UpdateAppointmentStatusInput } from './appointments.validation';


export function createAppointment(input: CreateAppointmentInput) {
  // `website` est le piège à robots (déjà vérifié vide par la validation) : ce n'est pas une colonne.
  const { website: _website, ...data } = input;

  return prisma.appointment.create({
    data: {
      ...data,
      // Prisma attend un vrai objet Date (ou une chaîne ISO complète avec l'heure) pour un
      // champ DateTime — une simple chaîne "2026-07-02" fait planter son parseur.
      preferredDate: data.preferredDate ? new Date(data.preferredDate) : undefined,
    } as Prisma.AppointmentUncheckedCreateInput,
  });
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


