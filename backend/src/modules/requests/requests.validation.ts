import { z } from 'zod';
import { RequestKind, RequestStatus } from '@prisma/client';
import { paginationQuerySchema } from '@/lib/pagination';

const status = z.enum(Object.values(RequestStatus) as [RequestStatus, ...RequestStatus[]]);
const kind = z.enum(Object.values(RequestKind) as [RequestKind, ...RequestKind[]]);

export const listRequestsQuerySchema = paginationQuerySchema.extend({
  status: status.optional(),
  kind: kind.optional(),
  assignedToId: z.string().trim().max(64).optional(),
});

export const updateRequestSchema = z
  .object({
    status: status.optional(),
    assignedToId: z.string().trim().min(1).max(64).nullable().optional(),
    contactId: z.string().trim().min(1).max(64).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Aucune modification fournie.' });

export type ListRequestsQuery = z.infer<typeof listRequestsQuerySchema>;
export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;
