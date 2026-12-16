import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import type { TherapistInput, TherapistUpdateInput } from './therapists.validation';

type TherapistRecord = Awaited<ReturnType<typeof getTherapist>>;

/** Version publique : jamais de courriel ni de téléphone (publication non confirmée, P1-3). */
export function toPublicTherapist<T extends Pick<TherapistRecord, 'email' | 'phone'>>(therapist: T): Omit<T, 'email' | 'phone'> {
  const { email: _email, phone: _phone, ...rest } = therapist;
  return rest;
}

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
