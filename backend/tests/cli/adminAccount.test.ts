import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/password';
import { normalizeEmail, provisionAdmin } from '@/cli/adminAccount';
import { resetDb, disconnectDb } from '../helpers/db';
import { createUser } from '../helpers/factories';

afterEach(resetDb);
afterAll(disconnectDb);

const VALID_PASSWORD = 'un-mot-de-passe-solide-12';
const neverAskPassword = async (): Promise<string> => {
  throw new Error('le mot de passe ne doit pas être demandé');
};
const neverConfirm = async (): Promise<boolean> => {
  throw new Error('aucune confirmation attendue');
};

describe('normalizeEmail', () => {
  it('enlève les espaces et met en minuscules', () => {
    expect(normalizeEmail('  Admin@Inaref-Test.COM ')).toBe('admin@inaref-test.com');
  });

  it.each(['', 'pas-un-email', 'a@', '@b.com'])('refuse %p', (raw) => {
    expect(normalizeEmail(raw)).toBeNull();
  });
});

describe('provisionAdmin : nouveau compte', () => {
  it('crée un administrateur avec un mot de passe haché et trace la création sans le mot de passe', async () => {
    const outcome = await provisionAdmin({
      email: 'cli-new@inaref-test.com',
      name: 'Nouvel Admin',
      getPassword: async () => VALID_PASSWORD,
      confirmPromotion: neverConfirm,
    });

    expect(outcome).toEqual({ kind: 'created' });
    const user = await prisma.user.findUniqueOrThrow({ where: { email: 'cli-new@inaref-test.com' } });
    expect(user.role).toBe('admin');
    expect(user.password).not.toBe(VALID_PASSWORD);
    expect(await verifyPassword(VALID_PASSWORD, user.password)).toBe(true);

    const logs = await prisma.auditLog.findMany({ where: { action: 'admin.created_via_cli' } });
    expect(logs).toHaveLength(1);
    expect(logs[0].entityId).toBe(user.id);
    expect(JSON.stringify(logs[0])).not.toContain(VALID_PASSWORD);
  });

  it('refuse un mot de passe trop court sans créer de compte ni de trace', async () => {
    const outcome = await provisionAdmin({
      email: 'cli-short@inaref-test.com',
      name: 'Admin',
      getPassword: async () => 'court',
      confirmPromotion: neverConfirm,
    });

    expect(outcome.kind).toBe('invalid_password');
    expect(await prisma.user.count()).toBe(0);
    expect(await prisma.auditLog.count()).toBe(0);
  });
});

describe('provisionAdmin : compte déjà administrateur', () => {
  it('ne demande aucune confirmation et ne change rien (sessions conservées, aucune trace)', async () => {
    const existing = await createUser({ email: 'cli-already@inaref-test.com', role: 'admin' });

    const outcome = await provisionAdmin({
      email: 'cli-already@inaref-test.com',
      name: 'Admin',
      getPassword: neverAskPassword,
      confirmPromotion: neverConfirm,
    });

    expect(outcome).toEqual({ kind: 'already_admin' });
    const after = await prisma.user.findUniqueOrThrow({ where: { id: existing.id } });
    expect(after.tokenVersion).toBe(existing.tokenVersion);
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('un administrateur DÉSACTIVÉ passe quand même par la confirmation de réactivation', async () => {
    await createUser({ email: 'cli-already-off@inaref-test.com', role: 'admin', isActive: false });
    let asked = false;

    const outcome = await provisionAdmin({
      email: 'cli-already-off@inaref-test.com',
      name: 'Admin',
      getPassword: neverAskPassword,
      confirmPromotion: async () => {
        asked = true;
        return false;
      },
    });

    expect(asked).toBe(true);
    expect(outcome).toEqual({ kind: 'declined' });
  });
});

describe('provisionAdmin : compte existant', () => {
  it('ne change rien si la promotion est refusée', async () => {
    const existing = await createUser({ email: 'cli-declined@inaref-test.com', role: 'viewer' });

    const outcome = await provisionAdmin({
      email: 'cli-declined@inaref-test.com',
      name: 'Admin',
      getPassword: neverAskPassword,
      confirmPromotion: async () => false,
    });

    expect(outcome).toEqual({ kind: 'declined' });
    const after = await prisma.user.findUniqueOrThrow({ where: { id: existing.id } });
    expect(after.role).toBe('viewer');
    expect(after.tokenVersion).toBe(existing.tokenVersion);
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('promeut après confirmation : rôle admin, compte réactivé, sessions révoquées, opération tracée', async () => {
    const existing = await createUser({ email: 'cli-promote@inaref-test.com', role: 'viewer', isActive: false });
    let shown: { role: string; isActive: boolean } | undefined;

    const outcome = await provisionAdmin({
      email: 'cli-promote@inaref-test.com',
      name: 'Admin',
      getPassword: neverAskPassword,
      confirmPromotion: async (info) => {
        shown = info;
        return true;
      },
    });

    expect(outcome).toEqual({ kind: 'promoted' });
    expect(shown).toMatchObject({ role: 'viewer', isActive: false });
    const after = await prisma.user.findUniqueOrThrow({ where: { id: existing.id } });
    expect(after.role).toBe('admin');
    expect(after.isActive).toBe(true);
    expect(after.tokenVersion).toBe(existing.tokenVersion + 1);
    expect(after.password).toBe(existing.password);

    const logs = await prisma.auditLog.findMany({ where: { action: 'admin.promoted_via_cli' } });
    expect(logs).toHaveLength(1);
    expect(logs[0].entityId).toBe(existing.id);
    expect(logs[0].meta).toEqual({ previousRole: 'viewer', wasActive: false });
  });
});
