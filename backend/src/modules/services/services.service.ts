import { toPublicTherapist } from '@/modules/therapists/therapists.service';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import type { ServiceInput, ServiceUpdateInput } from './services.validation';

export function listServices() {
  return prisma.service.findMany({ orderBy: [{ order: 'asc' }, { name: 'asc' }] });
}

export async function getService(id: string) {
  const service = await prisma.service.findUnique({ where: { id } });

  if (!service) throw AppError.notFound('Service introuvable.');

  return service;
}

/**
 * Praticiens liés à un service. `onlyConfirmed` filtre sur les affectations
 * status="confirme" — utilisé par le sélecteur du formulaire de prise de RDV.
 */
export async function getTherapistsForService(serviceId: string, onlyConfirmed = false) {
  const links = await prisma.therapistService.findMany({
    where: {
      serviceId,
      ...(onlyConfirmed ? { status: 'confirme' } : {}),
    },
    orderBy: [{ isPrimary: 'desc' }],
    include: { therapist: true },
  });

  // Route publique : jamais de courriel ni de téléphone (P1-3).
  return links.map((link) => ({
    ...toPublicTherapist(link.therapist),
    isPrimary: link.isPrimary,
    assignmentStatus: link.status,
  }));
}

export function createService(data: ServiceInput) {
  return prisma.service.create({ data });
}

export async function updateService(id: string, data: ServiceUpdateInput) {
  await getService(id); // 404 explicite si absent

  return prisma.service.update({ where: { id }, data });
}

export async function deleteService(id: string) {
  await getService(id);
  await prisma.service.delete({ where: { id } });
}
