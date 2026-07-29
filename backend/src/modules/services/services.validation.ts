import { z } from 'zod';

export const serviceInputSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().max(255).nullish(),
  category: z.string().max(255).nullish(),
  department: z.string().max(255).nullish(),
  description: z.string().nullish(),
  fullContent: z.string().nullish(),
  iconName: z.string().max(255).nullish(),
  imageUrl: z.string().max(2048).nullish(),
  conditionsTreated: z.string().nullish(),
  isFeatured: z.boolean().optional(),
  order: z.number().int().optional(),
});

export const serviceUpdateSchema = serviceInputSchema.partial();

export type ServiceInput = z.infer<typeof serviceInputSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
