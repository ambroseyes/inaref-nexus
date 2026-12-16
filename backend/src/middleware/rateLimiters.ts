import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request } from 'express';

const byEmailAndIp = (req: Request): string => {
  const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase() : 'unknown';

  return `${email}|${ipKeyGenerator(req.ip ?? 'unknown')}`;
};

const jsonRateLimitMessage = { message: 'Trop de tentatives. Merci de réessayer plus tard.' };

// Étapes MFA (vérification, enrôlement, désactivation) : par IP ; le verrouillage par compte est dans la base.
export const mfaIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});

// Anti brute-force sur le login, par IP seule : le couple email+IP ci-dessous se contourne en changeant d'email.
export const loginIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});

// Anti brute-force sur le login : 5 tentatives / minute par couple email+IP.
export const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: byEmailAndIp,
  message: jsonRateLimitMessage,
});

// Plafond par IP seule sur forgot-password : le couple email+IP ci-dessous se contourne en changeant d'email.
const FORGOT_PASSWORD_IP_LIMIT_PER_MINUTE = 10;

export const forgotPasswordIpLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: FORGOT_PASSWORD_IP_LIMIT_PER_MINUTE,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});

// Anti spam d'emails de réinitialisation.
export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: byEmailAndIp,
  message: jsonRateLimitMessage,
});

// Reset-password n'a pas d'email dans son body (seulement un token) : clé par IP uniquement.
// Anti brute-force sur le token, pas anti-spam d'email (déjà couvert par forgotPasswordLimiter).
export const resetPasswordLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});

// Écritures publiques (rendez-vous) : 5 req / 60s par IP, repris du cahier des charges.
export const publicWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});

// Recherche publique : lecture seule mais interrogée à la frappe (avec anti-rebond côté UI) ; 30 req / 60s par IP.
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: jsonRateLimitMessage,
});
