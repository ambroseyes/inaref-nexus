import { nullish, z } from 'zod';

// Zod exécute `refine` même si le format est déjà refusé : cette fonction ne doit donc jamais lever d'exception.
function isRealCalendarDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const createAppointmentSchema= z.object({
  patientName: z.string().min(1).max(120),
  patientPhone: z.string().regex(/^[0-9\s+\-()]{6,30}$/, 'Numéro de téléphone invalide (6 à 30 caractères : chiffres, espaces, +, -, parenthèses).'),
  patientEmail: z.email().max(255).nullish(),
  civility: z.enum([ 'M', 'Mme', 'Mx', 'Mlle', 'Dr', 'Prof']).nullish(),
  service: z.string().min(1).max(200),
  serviceId: z.uuid().optional(),
  therapistId: z.uuid().optional(),
  // Format YYYY-MM-DD (champ <input type="date">) et date réelle : « 2026-02-31 » est refusé.
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (AAAA-MM-JJ).')
    .refine((value) => isRealCalendarDate(value), 'Date invalide.')
    .nullish(),
  preferredTimeSlot: z.string().max(50).nullish(),
  // Piège à robots : champ invisible pour les humains, que le formulaire laisse vide. Rempli = robot.
  // Il n'est pas refusé ici (une erreur révélerait le piège) : le contrôleur feint le succès sans rien enregistrer.
  website: z.string().max(200).optional(),
  notes: z.string().max(2000).nullish(),
});


export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export const updateAppointmentStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
});
export type UpdateAppointmentStatusInput = z.infer<typeof updateAppointmentStatusSchema>;
