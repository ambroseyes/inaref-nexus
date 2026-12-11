import { z } from 'zod';

// Piège à robots : champ invisible que le formulaire laisse vide. Rempli = robot. Il n'est pas refusé par la
// validation (une erreur révélerait le piège) : les handlers feignent le succès sans rien enregistrer.
const honeypot = z.string().max(200).optional();

export const contactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(190),
  phone: z.string().trim().regex(/^[0-9\s+\-()]{6,30}$/).optional().or(z.literal('')),
  subject: z.string().trim().max(190).optional(),
  message: z.string().trim().min(1).max(5000),
  website: honeypot,
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(190),
  website: honeypot,
});

export type ContactRequestInput = z.infer<typeof contactRequestSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;
