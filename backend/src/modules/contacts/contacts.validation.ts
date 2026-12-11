import { z } from 'zod';
import { ContactType } from '@prisma/client';
import { paginationQuerySchema } from '@/lib/pagination';

const contactType = z.enum(Object.values(ContactType) as [ContactType, ...ContactType[]]);
const optionalText = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);

const contactFields = {
  name: z.string().trim().min(1).max(160),
  type: contactType,
  email: z.string().trim().toLowerCase().email().max(190).nullish().transform((v) => v || null),
  phone: optionalText(40),
  organization: optionalText(190),
  position: optionalText(120),
  city: optionalText(120),
  country: optionalText(120),
  notes: optionalText(5000),
  ownerId: z.string().trim().min(1).max(64).nullish(),
};

export const createContactSchema = z.object(contactFields).partial({ type: true });

export const updateContactSchema = z
  .object(contactFields)
  .partial()
  .extend({ archived: z.boolean().optional() })
  .refine((v) => Object.keys(v).length > 0, { message: 'Aucune modification fournie.' });

export const listContactsQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  type: contactType.optional(),
  archived: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type ListContactsQuery = z.infer<typeof listContactsQuerySchema>;
