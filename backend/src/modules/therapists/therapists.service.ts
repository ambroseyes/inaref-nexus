import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import type { TherapistInput, TherapistUpdateInput } from './therapists.validation';

export function listTherapists() {
  return prisma.therapist.findMany({ orderBy: [{ order: 'asc' }, { fullName: 'asc' }] });
}

export async function getTherapist(id: string) {
  const therapist = await prisma.therapist.findUnique({ where: { id } });

  if (!therapist) throw AppError.notFound('Médecin introuvable.');

  return therapist;
}

export async function getServicesForTherapist(therapistId: string) {
  const links = await prisma.therapistService.findMany({
    where: { therapistId },
    orderBy: [{ isPrimary: 'desc' }],
    include: { service: true },
  });

  return links.map((link) => link.service);
}

export function createTherapist(data: TherapistInput) {
  return prisma.therapist.create({ data });
}

export async function updateTherapist(id: string, data: TherapistUpdateInput) {
  await getTherapist(id);

  return prisma.therapist.update({ where: { id }, data });
}

export async function deleteTherapist(id: string) {
  await getTherapist(id);
  await prisma.therapist.delete({ where: { id } });
}
