import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { SubscriberStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { recordAudit } from '@/lib/audit';
import { buildMeta, paginationQuerySchema } from '@/lib/pagination';
import { validateBody, validateQuery } from '@/middleware/validate';

const statusSchema = z.enum(Object.values(SubscriberStatus) as [SubscriberStatus, ...SubscriberStatus[]]);
const listQuerySchema = paginationQuerySchema.extend({ status: statusSchema.optional(), q: z.string().trim().max(100).optional() });
const updateSchema = z.object({ status: statusSchema });

export const adminNewsletterRouter = Router();

adminNewsletterRouter.get('/', validateQuery(listQuerySchema), async (req: Request, res: Response) => {
  const { page, perPage, status, q } = req.query as unknown as z.infer<typeof listQuerySchema>;
  const where = { ...(status ? { status } : {}), ...(q ? { email: { contains: q } } : {}) };

  const [total, data] = await Promise.all([
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.findMany({ where, orderBy: { subscribedAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
  ]);

  res.json({ data, meta: buildMeta(total, page, perPage) });
});

adminNewsletterRouter.patch('/:id', validateBody(updateSchema), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { id } });
  if (!existing) throw AppError.notFound('Abonné introuvable.');

  const { status } = req.body as z.infer<typeof updateSchema>;
  const subscriber = await prisma.newsletterSubscriber.update({
    where: { id },
    data: { status, unsubscribedAt: status === 'unsubscribed' ? new Date() : null },
  });
  if (existing.status !== status) {
    await recordAudit({ userId: req.user!.id, action: 'newsletter.status_change', entity: 'newsletter', entityId: id, meta: { from: existing.status, to: status } });
  }

  res.json({ subscriber });
});
