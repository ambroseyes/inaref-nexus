import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

/**
 * Valide et remplace req.body par la version parsée/typée du schéma.
 * Les erreurs Zod sont interceptées par errorHandler (422 + détail par champ).
 */
export function validateBody(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
}

export function validateQuery(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    // Express 5 : `req.query` est un accesseur en lecture seule, on le redéfinit avec la version parsée.
    Object.defineProperty(req, 'query', { value: schema.parse(req.query) as Request['query'], writable: true, configurable: true });
    next();
  };
}
