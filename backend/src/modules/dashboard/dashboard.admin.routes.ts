import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { hasPermission } from '@/lib/permissions';

async function crmStats() {
  const [contacts, newRequests, subscribers, appointmentsPending, byType, recentRequests] = await Promise.all([
    prisma.contact.count({ where: { archivedAt: null } }),
    prisma.inboundRequest.count({ where: { status: 'new' } }),
    prisma.newsletterSubscriber.count({ where: { status: 'subscribed' } }),
    prisma.appointment.count({ where: { status: 'pending' } }),
    prisma.contact.groupBy({ by: ['type'], where: { archivedAt: null }, _count: { _all: true } }),
    prisma.inboundRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { contact: { select: { id: true, name: true } } },
    }),
  ]);

  return {
    contacts,
    newRequests,
    subscribers,
    appointmentsPending,
    contactsByType: Object.fromEntries(byType.map((row) => [row.type, row._count._all])),
    recentRequests,
  };
}

async function contentStats() {
  const [articles, services, therapists] = await Promise.all([prisma.article.count(), prisma.service.count(), prisma.therapist.count()]);

  return { articles, services, therapists };
}

export const adminDashboardRouter = Router();

// Chaque bloc n'est renvoyé que si le rôle y a droit : un éditeur ne voit pas le CRM.
adminDashboardRouter.get('/', async (req: Request, res: Response) => {
  const role = req.user!.role;
  const [crm, content] = await Promise.all([
    hasPermission(role, 'crm:read') ? crmStats() : Promise.resolve(null),
    hasPermission(role, 'content:read') ? contentStats() : Promise.resolve(null),
  ]);

  res.json({ crm, content });
});
