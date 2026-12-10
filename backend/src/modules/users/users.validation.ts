import { z } from 'zod';
import { Role } from '@prisma/client';
import { PASSWORD_MIN_LENGTH } from '@/modules/auth/auth.validation';
import { paginationQuerySchema } from '@/lib/pagination';

// Un compte du back-office a un rôle d'équipe : le rôle public `user` n'est pas attribuable ici.
const staffRoleSchema = z.enum([Role.admin, Role.editor, Role.sales_manager, Role.collaborator, Role.viewer]);

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(190),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(200),
  role: staffRoleSchema,
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    role: staffRoleSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Aucune modification fournie.' });

export const listUsersQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(100).optional(),
  role: staffRoleSchema.optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
