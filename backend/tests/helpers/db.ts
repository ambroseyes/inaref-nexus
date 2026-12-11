import { prisma } from '@/lib/prisma';

/**
 * Vide toutes les tables entre les tests (ordre inverse des FK).
 * Base de test dédiée (inaref_nexus_test) — jamais la base de dev/prod.
 */
export async function resetDb(): Promise<void> {
  await prisma.inboundRequest.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.therapistService.deleteMany();
  await prisma.article.deleteMany();
  await prisma.therapist.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect();
}
