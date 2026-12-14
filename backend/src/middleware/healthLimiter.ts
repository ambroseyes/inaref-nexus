import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request } from 'express';

/** Plafond par minute et par IP pour /up : large pour les sondes normales (toutes les quelques secondes). */
export const HEALTH_RATE_LIMIT = 120;

export const healthLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: HEALTH_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => ipKeyGenerator(req.ip ?? 'unknown'),
  message: { status: 'unavailable' },
});
