import { z } from 'zod';

const booleanFlag = (defaultValue: 'true' | 'false') =>
  z
    .enum(['true', 'false'])
    .default(defaultValue)
    .transform((value) => value === 'true');

export const envSchema = z
  .object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8000),
  // Doit être une URL http(s) valide ; seule son origine est utilisée pour CORS (voir app.ts).
  FRONTEND_URL: z
    .string()
    .url()
    .refine((value) => URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol), 'FRONTEND_URL doit être une URL http(s)'),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET doit faire au moins 32 caractères')
    .refine((value) => !value.toUpperCase().includes('CHANGE_ME'), 'JWT_SECRET est encore la valeur d\'exemple (CHANGE_ME)'),
  JWT_EXPIRES_IN: z.string().default('12h'),
  // Nombre de proxys inverses de confiance devant l'app (0 = aucun : req.ip est l'adresse du client direct).
  // À régler exactement : trop haut, l'en-tête X-Forwarded-For devient falsifiable par le client ; trop bas,
  // toutes les requêtes semblent venir du proxy et les limites de débit deviennent communes à tous.
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  MAIL_HOST: z.string().default('127.0.0.1'),
  MAIL_PORT: z.coerce.number().int().positive().default(1025),
  // TLS implicite dès la connexion (port 465 typiquement). Faux = port 587/25 avec STARTTLS.
  MAIL_SECURE: booleanFlag('false'),
  // Exige STARTTLS (échec plutôt que bascule en clair) quand MAIL_SECURE=false. Ignoré si MAIL_SECURE=true.
  // Vrai par défaut : un pilote SMTP distant ne doit pas pouvoir être rétrogradé en clair. Mettre false
  // uniquement pour un relais local de développement sans TLS (MailHog, port 1025).
  MAIL_REQUIRE_TLS: booleanFlag('true'),
  MAIL_USER: z.string().optional(),
  MAIL_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().default('INAREF Nexus <no-reply@inaref.com>'),
  MAIL_DRIVER: z.enum(['log', 'smtp']).default('log'),
  // Adresse qui reçoit un email à chaque demande entrante (contact, rendez-vous, newsletter). Vide = pas d'email.
  NOTIFY_EMAIL: z.preprocess((value) => (value === '' ? undefined : value), z.string().email().optional()),
  // Renvoie le message brut des erreurs inattendues dans la réponse HTTP (diagnostic uniquement).
  // Ignoré en production. Désactivé par défaut : ces messages peuvent révéler des chemins, des
  // noms d'hôte ou des requêtes internes à n'importe quel visiteur.
  // MFA du personnel. Clé AES-256 (64 caractères hexadécimaux) chiffrant les secrets TOTP en base.
  // Obligatoire en production ; hors production, une clé est dérivée de JWT_SECRET si elle est absente.
  MFA_ENCRYPTION_KEY: z.preprocess((value) => (value === '' ? undefined : value), z.string().regex(/^[0-9a-fA-F]{64}$/, 'MFA_ENCRYPTION_KEY doit faire 64 caractères hexadécimaux (32 octets)').optional()),
  // Si vrai, un compte du personnel sans MFA doit enrôler un facteur avant d'obtenir une session.
  MFA_REQUIRED_FOR_STAFF: booleanFlag('false'),
  // Nom affiché dans l'application d'authentification.
  MFA_ISSUER: z.string().trim().min(1).max(60).default('INAREF Nexus'),
  DEBUG_ERRORS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
})
  .refine((e) => Boolean(e.MAIL_USER) === Boolean(e.MAIL_PASSWORD), {
    // Un seul des deux identifiants SMTP serait ignoré ou rejeté silencieusement par le serveur.
    message: 'MAIL_USER et MAIL_PASSWORD doivent être définis ensemble',
    path: ['MAIL_PASSWORD'],
  })
  .refine((e) => e.NODE_ENV !== 'production' || Boolean(e.MFA_ENCRYPTION_KEY), {
    // Sans clé dédiée, la clé dériverait de JWT_SECRET : une fuite de ce secret ouvrirait aussi les secrets TOTP.
    message: 'MFA_ENCRYPTION_KEY est obligatoire en production',
    path: ['MFA_ENCRYPTION_KEY'],
  })
  .refine((e) => e.NODE_ENV !== 'production' || e.MAIL_DRIVER === 'smtp', {
    // Le pilote 'log' écrit les liens de réinitialisation (valides) dans les journaux et n'envoie aucun email.
    message: "MAIL_DRIVER doit valoir 'smtp' en production",
    path: ['MAIL_DRIVER'],
  });
