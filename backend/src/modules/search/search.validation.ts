import { z } from 'zod';

export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 100;

export const searchQuerySchema = z.object({
  q: z
    .string({ error: 'La recherche est obligatoire.' })
    .trim()
    .min(SEARCH_MIN_LENGTH, `Saisissez au moins ${SEARCH_MIN_LENGTH} caractères.`)
    .max(SEARCH_MAX_LENGTH, `La recherche ne doit pas dépasser ${SEARCH_MAX_LENGTH} caractères.`),
  category: z.enum(['services', 'therapists', 'articles']).optional(),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;
