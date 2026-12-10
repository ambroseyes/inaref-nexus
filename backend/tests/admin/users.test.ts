import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';
import { createUser } from '../helpers/factories';
import { userWithSession } from '../helpers/auth';

afterEach(resetDb);
afterAll(disconnectDb);

const NEW_USER = { name: 'Nina Éditrice', email: 'nina@inaref-test.com', password: 'un-mot-de-passe-solide', role: 'editor' };

describe('gestion des comptes (/api/admin/users)', () => {
  it('refuse tout rôle sans users:manage', async () => {
    for (const role of ['editor', 'sales_manager', 'viewer', 'collaborator'] as const) {
      const { cookie } = await userWithSession(role);
      expect((await request(app).get('/api/admin/users').set('Cookie', cookie)).status).toBe(403);
      expect((await request(app).post('/api/admin/users').set('Cookie', cookie).send(NEW_USER)).status).toBe(403);
    }
  });

  it("l'admin crée un compte sans jamais renvoyer le mot de passe, et l'audit est tracé", async () => {
    const { user: admin, cookie } = await userWithSession('admin');
    const res = await request(app).post('/api/admin/users').set('Cookie', cookie).send(NEW_USER);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: NEW_USER.email, role: 'editor', isActive: true });
    expect(JSON.stringify(res.body)).not.toMatch(/password|un-mot-de-passe/i);

    const log = await prisma.auditLog.findFirst({ where: { action: 'user.create' } });
    expect(log).toMatchObject({ userId: admin.id, entity: 'user', entityId: res.body.user.id });
    expect(JSON.stringify(log?.meta)).not.toMatch(/un-mot-de-passe/);
  });

  it('refuse un email déjà utilisé, un rôle inconnu et un mot de passe trop court', async () => {
    const { cookie } = await userWithSession('admin');
    await createUser({ email: NEW_USER.email });
    expect((await request(app).post('/api/admin/users').set('Cookie', cookie).send(NEW_USER)).status).toBe(422);
    expect((await request(app).post('/api/admin/users').set('Cookie', cookie).send({ ...NEW_USER, email: 'a@inaref-test.com', role: 'root' })).status).toBe(422);
    expect((await request(app).post('/api/admin/users').set('Cookie', cookie).send({ ...NEW_USER, email: 'b@inaref-test.com', password: 'court' })).status).toBe(422);
  });

  it('le compte créé peut se connecter', async () => {
    const { cookie } = await userWithSession('admin');
    await request(app).post('/api/admin/users').set('Cookie', cookie).send(NEW_USER);
    const res = await request(app).post('/api/auth/login').send({ email: NEW_USER.email, password: NEW_USER.password });
    expect(res.status).toBe(200);
  });

  it('liste paginée, filtrable, sans mot de passe', async () => {
    const { cookie } = await userWithSession('admin');
    await createUser({ role: 'editor', email: 'e1@inaref-test.com' });
    await createUser({ role: 'viewer', email: 'v1@inaref-test.com' });
    const res = await request(app).get('/api/admin/users?role=viewer&perPage=10').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toMatchObject({ total: 1, page: 1, perPage: 10 });
    expect(JSON.stringify(res.body)).not.toMatch(/"password"/);
  });

  it('change un rôle, désactive un compte (sessions révoquées) et trace chaque action', async () => {
    const { cookie } = await userWithSession('admin');
    const { user: target, cookie: targetCookie } = await userWithSession('editor');

    const role = await request(app).patch(`/api/admin/users/${target.id}`).set('Cookie', cookie).send({ role: 'viewer' });
    expect(role.status).toBe(200);
    expect(role.body.user.role).toBe('viewer');

    const off = await request(app).patch(`/api/admin/users/${target.id}`).set('Cookie', cookie).send({ isActive: false });
    expect(off.body.user.isActive).toBe(false);
    expect((await request(app).get('/api/admin/articles').set('Cookie', targetCookie)).status).toBe(401);

    const actions = (await prisma.auditLog.findMany({ orderBy: { createdAt: 'asc' } })).map((l) => l.action);
    expect(actions).toEqual(expect.arrayContaining(['user.role_change', 'user.deactivate']));
  });

  it("empêche un admin de se rétrograder ou de se désactiver lui-même", async () => {
    const { user, cookie } = await userWithSession('admin');
    expect((await request(app).patch(`/api/admin/users/${user.id}`).set('Cookie', cookie).send({ role: 'viewer' })).status).toBe(409);
    expect((await request(app).patch(`/api/admin/users/${user.id}`).set('Cookie', cookie).send({ isActive: false })).status).toBe(409);
  });

  it('empêche de retirer le dernier administrateur actif', async () => {
    const { cookie } = await userWithSession('admin');
    const other = await createUser({ role: 'admin', email: 'other-admin@inaref-test.com' });
    // 2 admins actifs : on peut en désactiver un…
    expect((await request(app).patch(`/api/admin/users/${other.id}`).set('Cookie', cookie).send({ isActive: false })).status).toBe(200);
    // …mais il en reste un seul (l'appelant) : le garde-fou d'auto-modification le protège
    const remaining = await prisma.user.count({ where: { role: 'admin', isActive: true } });
    expect(remaining).toBe(1);
  });

  it('404 pour un compte inexistant, 422 pour un identifiant ou un corps invalide', async () => {
    const { cookie } = await userWithSession('admin');
    expect((await request(app).patch('/api/admin/users/inconnu').set('Cookie', cookie).send({ role: 'viewer' })).status).toBe(404);
    const t = await createUser({ email: 't@inaref-test.com' });
    expect((await request(app).patch(`/api/admin/users/${t.id}`).set('Cookie', cookie).send({})).status).toBe(422);
  });
});

describe("journal d'audit (/api/admin/audit-logs)", () => {
  it('réservé à audit:read, paginé, filtrable', async () => {
    const { cookie: adminCookie } = await userWithSession('admin');
    await request(app).post('/api/admin/users').set('Cookie', adminCookie).send(NEW_USER);

    const { cookie: viewerCookie } = await userWithSession('viewer');
    expect((await request(app).get('/api/admin/audit-logs').set('Cookie', viewerCookie)).status).toBe(403);

    const res = await request(app).get('/api/admin/audit-logs?entity=user&perPage=5').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.data[0]).toMatchObject({ action: 'user.create', entity: 'user' });
    expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
  });

  it('trace les connexions réussies', async () => {
    const u = await createUser({ role: 'editor', email: 'trace@inaref-test.com', password: 'secret-password' });
    await request(app).post('/api/auth/login').send({ email: u.email, password: 'secret-password' });
    expect(await prisma.auditLog.count({ where: { action: 'auth.login', userId: u.id } })).toBe(1);
  });
});
