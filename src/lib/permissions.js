/**
 * Miroir de la matrice du backend (backend/src/lib/permissions.ts), utilisé UNIQUEMENT pour adapter
 * l'interface (menus, pages visibles). Le serveur reste l'autorité : chaque appel API est re-vérifié côté serveur.
 */
const ALL = ["content:read", "content:write", "crm:read", "crm:write", "crm:assign", "crm:own", "newsletter:manage", "users:manage", "audit:read"];

const ROLE_PERMISSIONS = {
  admin: ALL,
  editor: ["content:read", "content:write"],
  sales_manager: ["content:read", "crm:read", "crm:write", "crm:assign", "newsletter:manage"],
  collaborator: ["content:read", "crm:own"],
  viewer: ["content:read", "crm:read"],
  user: [],
};

/** @param {string | undefined} role @param {string} permission */
export const hasPermission = (role, permission) => Boolean(role && ROLE_PERMISSIONS[role]?.includes(permission));

/** Un compte « équipe » est un rôle qui possède au moins une permission. */
export const isStaffRole = (role) => Boolean(role && ROLE_PERMISSIONS[role]?.length);
