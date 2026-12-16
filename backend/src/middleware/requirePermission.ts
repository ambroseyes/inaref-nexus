import type { NextFunction, Request, Response } from 'express';
import { AppError } from '@/lib/AppError';
import { hasPermission, type Permission } from '@/lib/permissions';

/** Fail-closed : à utiliser après `requireAuth`. Refuse sans la permission explicite. */
export function requirePermission(permission: Permission) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !hasPermission(req.user.role, permission)) {
      return next(AppError.forbidden());
    }

    next();
  };
}

/** Autorise si l'utilisateur détient au moins une des permissions. */
export function requireAnyPermission(permissions: Permission | readonly Permission[]) {
  const list = Array.isArray(permissions) ? permissions : [permissions as Permission];

  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !list.some((permission) => hasPermission(req.user!.role, permission))) {
      return next(AppError.forbidden());
    }

    next();
  };
}

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Lecture (GET) → permission `read`, toute autre méthode → permission `write`. */
export function requireAccess(access: { read: Permission | readonly Permission[]; write: Permission | readonly Permission[] }) {
  const needsRead = requireAnyPermission(access.read);
  const needsWrite = requireAnyPermission(access.write);

  return (req: Request, res: Response, next: NextFunction) =>
    (READ_METHODS.has(req.method) ? needsRead : needsWrite)(req, res, next);
}
