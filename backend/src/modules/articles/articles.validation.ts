import { z } from 'zod';

export const articleInputSchema = z.object({
  title: z.string().min(1).max(255),
  slug: z.string().max(255).optional(),
  category: z.enum(['Actualites', 'Evenements', 'Recherche', 'Education', 'Sante']),
  excerpt: z.string().max(255).optional(),
  content: z.string().optional(),
  imageUrl: z.string().optional(),
  author: z.string().optional(),
  tags: z.string().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  publishDate: z.string().optional(),
});

export const articleUpdateSchema = articleInputSchema.partial();

export type ArticleInput = z.infer<typeof articleInputSchema>;
export type ArticleUpdateInput = z.infer<typeof articleUpdateSchema>;

