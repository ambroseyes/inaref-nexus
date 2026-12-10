import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { buildMeta, paginationQuerySchema } from '@/lib/pagination';
import { validateQuery } from '@/middleware/validate';

const auditQuerySchema = paginationQuerySchema.extend({
  entity: z.string().trim().max(60).optional(),
  action: z.string().trim().max(60).optional(),
  userId: z.string().trim().max(64).optional(),
});

async function listAuditHandler(req: Request, res: Response) {
  const { page, perPage, entity, action, userId } = req.query as unknown as z.infer<typeof auditQuerySchema>;
  const where = { ...(entity && { entity }), ...(action && { action }), ...(userId && { userId }) };

  const [total, data] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * perPage, take: perPage }),
  ]);

  res.json({ data, meta: buildMeta(total, page, perPage) });
}

export const adminAuditRouter = Router();
adminAuditRouter.get('/', validateQuery(auditQuerySchema), listAuditHandler);
