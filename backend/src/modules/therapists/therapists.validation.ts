import { z } from 'zod';

export const therapistInputSchema = z.object({
  fullName: z.string().min(1).max(255),
  title: z.string().max(50).nullish(),
  specialty: z.string().min(1).max(255),
  specialtyCategory: z.string().max(255).nullish(),
  department: z.string().max(255).nullish(),
  bio: z.string().nullish(),
  qualifications: z.string().nullish(),
  photoUrl: z.string().max(2048).nullish(),
  email: z.string().email().max(255).nullish(),
  phone: z.string().max(30).nullish(),
  isFeatured: z.boolean().optional(),
  order: z.number().int().optional(),
});

export const therapistUpdateSchema = therapistInputSchema.partial();

export type TherapistInput = z.infer<typeof therapistInputSchema>;
export type TherapistUpdateInput = z.infer<typeof therapistUpdateSchema>;
