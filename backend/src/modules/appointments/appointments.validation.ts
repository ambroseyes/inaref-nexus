import { nullish, z } from 'zod';

export const createAppointmentSchema= z.object({
  patientName: z.string().min(1).max(120),
  patientPhone: z.string().regex(/^[0-9\s+\-()]{6,30}$/),
  patientEmail: z.email().max(255).nullish(),
  civility: z.enum([ 'M', 'Mme', 'Mx', 'Mlle', 'Dr', 'Prof']).nullish(),
  service: z.string().min(1).max(200),
  serviceId: z.uuid().optional(),
  therapistId: z.uuid().optional(),
  preferredDate: z.string().max(2048).nullish(),
  preferredTimeSlot: z.string().nullish(),
  notes: z.string().max(2000).nullish(),
});


export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export const updateAppointmentStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
});
export type UpdateAppointmentStatusInput = z.infer<typeof updateAppointmentStatusSchema>;
