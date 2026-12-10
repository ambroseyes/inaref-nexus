import { hasPermission, isStaffRole, permissionsFor } from '@/lib/permissions';

describe('permissions par rôle', () => {
  test("l'administrateur possède toutes les permissions", () => {
    expect(hasPermission('admin', 'users:manage')).toBe(true);
    expect(hasPermission('admin', 'audit:read')).toBe(true);
    expect(hasPermission('admin', 'content:write')).toBe(true);
    expect(hasPermission('admin', 'crm:assign')).toBe(true);
  });

  test("l'éditeur gère les contenus mais pas le CRM ni les comptes", () => {
    expect(hasPermission('editor', 'content:write')).toBe(true);
    expect(hasPermission('editor', 'crm:read')).toBe(false);
    expect(hasPermission('editor', 'users:manage')).toBe(false);
  });

  test('le responsable commercial gère le CRM et la newsletter, sans écrire les contenus', () => {
    expect(hasPermission('sales_manager', 'crm:write')).toBe(true);
    expect(hasPermission('sales_manager', 'crm:assign')).toBe(true);
    expect(hasPermission('sales_manager', 'newsletter:manage')).toBe(true);
    expect(hasPermission('sales_manager', 'content:write')).toBe(false);
  });

  test("le collaborateur n'a accès qu'à ses propres éléments du CRM", () => {
    expect(hasPermission('collaborator', 'crm:own')).toBe(true);
    expect(hasPermission('collaborator', 'crm:read')).toBe(false);
    expect(hasPermission('collaborator', 'crm:write')).toBe(false);
  });

  test('le lecteur consulte sans rien modifier', () => {
    expect(hasPermission('viewer', 'content:read')).toBe(true);
    expect(hasPermission('viewer', 'crm:read')).toBe(true);
    expect(hasPermission('viewer', 'content:write')).toBe(false);
    expect(hasPermission('viewer', 'crm:write')).toBe(false);
  });

  test("un compte public (user) n'a aucune permission", () => {
    expect(permissionsFor('user')).toEqual([]);
    expect(isStaffRole('user')).toBe(false);
  });

  test("tout rôle d'équipe est reconnu comme tel", () => {
    for (const role of ['admin', 'editor', 'sales_manager', 'collaborator', 'viewer'] as const) {
      expect(isStaffRole(role)).toBe(true);
    }
  });
});
