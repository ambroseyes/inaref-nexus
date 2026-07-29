import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8000),
  FRONTEND_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET doit faire au moins 32 caractères'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  MAIL_HOST: z.string().default('127.0.0.1'),
  MAIL_PORT: z.coerce.number().int().positive().default(1025),
  MAIL_USER: z.string().optional(),
  MAIL_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().default('INAREF Nexus <no-reply@inaref.com>'),
  MAIL_DRIVER: z.enum(['log', 'smtp']).default('log'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Échec rapide et explicite plutôt qu'un crash obscur plus tard dans l'app.
  console.error('Configuration invalide (.env) :', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
