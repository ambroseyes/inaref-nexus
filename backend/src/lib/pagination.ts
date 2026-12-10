import { z } from 'zod';

export const MAX_PER_PAGE = 100;

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(MAX_PER_PAGE).default(20),
});

export interface PageMeta {
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export function buildMeta(total: number, page: number, perPage: number): PageMeta {
  return { total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}
