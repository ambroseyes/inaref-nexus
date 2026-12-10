import request from 'supertest';
import { app } from '@/app';
import { resetDb, disconnectDb } from '../helpers/db';
import { createUser } from '../helpers/factories';
import { userWithSession } from '../helpers/auth';

afterEach(resetDb);
afterAll(disconnectDb);

describe('accès aux routes admin selon le rôle', () => {
  it.each([
    ['editor', '/api/admin/articles', 200],
    ['editor', '/api/admin/appointments', 403],
    ['sales_manager', '/api/admin/appointments', 200],
    ['sales_manager', '/api/admin/articles', 200],
    ['viewer', '/api/admin/articles', 200],
    ['viewer', '/api/admin/appointments', 200],
    ['collaborator', '/api/admin/appointments', 403],
    ['user', '/api/admin/articles', 403],
  ] as const)('%s : GET %s → %i', async (role, path, status) => {
    const { cookie } = await userWithSession(role);
    const res = await request(app).get(path).set('Cookie', cookie);
    expect(res.status).toBe(status);
  });

  it('un lecteur ne peut pas écrire', async () => {
    const { cookie } = await userWithSession('viewer');
    const res = await request(app).post('/api/admin/articles').set('Cookie', cookie).send({});
    expect(res.status).toBe(403);
  });

  it('un éditeur peut écrire dans les contenus (validation atteinte, pas de 403)', async () => {
    const { cookie } = await userWithSession('editor');
    const res = await request(app).post('/api/admin/articles').set('Cookie', cookie).send({});
    expect(res.status).toBe(422);
  });

  it('sans session : 401', async () => {
    const res = await request(app).get('/api/admin/articles');
    expect(res.status).toBe(401);
  });
});

describe('connexion et comptes désactivés', () => {
  it('un éditeur actif peut se connecter', async () => {
    const u = await createUser({ role: 'editor', email: 'ed@inaref-test.com', password: 'secret-password' });
    const res = await request(app).post('/api/auth/login').send({ email: u.email, password: 'secret-password' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('editor');
  });

  it('un compte désactivé ne peut pas se connecter', async () => {
    const u = await createUser({ role: 'editor', email: 'off@inaref-test.com', password: 'secret-password', isActive: false });
    const res = await request(app).post('/api/auth/login').send({ email: u.email, password: 'secret-password' });
    expect(res.status).toBe(422);
  });

  it('un compte public (user) ne peut toujours pas se connecter', async () => {
    const u = await createUser({ role: 'user', email: 'pub@inaref-test.com', password: 'secret-password' });
    const res = await request(app).post('/api/auth/login').send({ email: u.email, password: 'secret-password' });
    expect(res.status).toBe(422);
  });

  it('une session existante est refusée dès que le compte est désactivé', async () => {
    const { user, cookie } = await userWithSession('editor');
    const { prisma } = await import('@/lib/prisma');
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    const res = await request(app).get('/api/admin/articles').set('Cookie', cookie);
    expect(res.status).toBe(401);
  });
});
