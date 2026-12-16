import type { Role } from '@prisma/client';

export type Permission =
  | 'content:read'
  | 'content:write'
  | 'crm:read'
  | 'crm:write'
  | 'crm:assign'
  | 'crm:own'
  | 'newsletter:manage'
  | 'users:manage'
  | 'audit:read';

const ALL_PERMISSIONS: readonly Permission[] = [
  'content:read',
  'content:write',
  'crm:read',
  'crm:write',
  'crm:assign',
  'crm:own',
  'newsletter:manage',
  'users:manage',
  'audit:read',
];

// Matrice rôle → permissions. Un rôle absent d'ici (ex. `user`, compte public) n'a aucun droit.
const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  admin: ALL_PERMISSIONS,
  editor: ['content:read', 'content:write'],
  sales_manager: ['content:read', 'crm:read', 'crm:write', 'crm:assign', 'newsletter:manage'],
  collaborator: ['content:read', 'crm:own'],
  viewer: ['content:read', 'crm:read'],
  user: [],
};

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/**
 * Périmètre d'accès au CRM : `all` (crm:read — lecture globale), `own` (crm:own — uniquement les fiches dont
 * l'utilisateur est responsable et les demandes qui lui sont assignées), ou null (aucun accès). Refus par défaut.
 */
export type CrmScope = 'all' | 'own';

export function crmScopeFor(role: Role): CrmScope | null {
  if (hasPermission(role, 'crm:read')) return 'all';
  if (hasPermission(role, 'crm:own')) return 'own';
  return null;
}

export function isStaffRole(role: Role): boolean {
  return ROLE_PERMISSIONS[role].length > 0;
}
