import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8000),
  FRONTEND_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET doit faire au moins 32 caractères'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  // Nombre de proxys inverses de confiance devant l'app (0 = aucun : req.ip est l'adresse du client direct).
  // À régler exactement : trop haut, l'en-tête X-Forwarded-For devient falsifiable par le client ; trop bas,
  // toutes les requêtes semblent venir du proxy et les limites de débit deviennent communes à tous.
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  MAIL_HOST: z.string().default('127.0.0.1'),
  MAIL_PORT: z.coerce.number().int().positive().default(1025),
  MAIL_USER: z.string().optional(),
  MAIL_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().default('INAREF Nexus <no-reply@inaref.com>'),
  MAIL_DRIVER: z.enum(['log', 'smtp']).default('log'),
  // Adresse qui reçoit un email à chaque demande entrante (contact, rendez-vous, newsletter). Vide = pas d'email.
  NOTIFY_EMAIL: z.string().email().optional(),
  // Renvoie le message brut des erreurs inattendues dans la réponse HTTP (diagnostic uniquement).
  // Ignoré en production. Désactivé par défaut : ces messages peuvent révéler des chemins, des
  // noms d'hôte ou des requêtes internes à n'importe quel visiteur.
  DEBUG_ERRORS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
})
  .refine((e) => e.NODE_ENV !== 'production' || e.MAIL_DRIVER === 'smtp', {
    // Le pilote 'log' écrit les liens de réinitialisation (valides) dans les journaux et n'envoie aucun email.
    message: "MAIL_DRIVER doit valoir 'smtp' en production",
    path: ['MAIL_DRIVER'],
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Échec rapide et explicite plutôt qu'un crash obscur plus tard dans l'app.
  console.error('Configuration invalide (.env) :', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
