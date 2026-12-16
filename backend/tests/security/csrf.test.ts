import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/jwt';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';
import { userWithSession } from '../helpers/auth';

afterEach(resetDb);
afterAll(disconnectDb);

const ALLOWED = new URL(process.env.FRONTEND_URL as string).origin;
const EVIL = 'https://evil.example';

describe('CSRF : contrôle de l’origine des écritures', () => {
  it("refuse une écriture admin authentifiée venant d'une autre origine, sans l'exécuter", async () => {
    const { cookie } = await userWithSession('admin');
    const res = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Origin', EVIL).send({ name: 'Piégé' });
    expect(res.status).toBe(403);
    expect(await prisma.contact.count()).toBe(0);
  });

  it("accepte la même écriture depuis l'origine du frontend", async () => {
    const { cookie } = await userWithSession('admin');
    const res = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Origin', ALLOWED).send({ name: 'Légitime' });
    expect(res.status).toBe(201);
  });

  it("refuse l'origine opaque « null » (iframe sandboxée, redirection)", async () => {
    const { cookie } = await userWithSession('admin');
    const res = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Origin', 'null').send({ name: 'x' });
    expect(res.status).toBe(403);
  });

  it("refuse une origine qui ressemble à l'origine autorisée (sous-domaine, préfixe)", async () => {
    const { cookie } = await userWithSession('admin');
    for (const origin of [`${ALLOWED}.evil.example`, ALLOWED.replace('://', '://sub.'), `${ALLOWED}:9999`]) {
      const res = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Origin', origin).send({ name: 'x' });
      expect(res.status).toBe(403);
    }
  });

  it('sans Origin, se rabat sur Referer', async () => {
    const { cookie } = await userWithSession('admin');
    const bad = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Referer', `${EVIL}/page`).send({ name: 'x' });
    expect(bad.status).toBe(403);
    const good = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Referer', `${ALLOWED}/admin`).send({ name: 'ok' });
    expect(good.status).toBe(201);
  });

  it('sans Origin ni Referer, refuse une requête navigateur cross-site (Sec-Fetch-Site)', async () => {
    const { cookie } = await userWithSession('admin');
    const res = await request(app).post('/api/admin/contacts').set('Cookie', cookie).set('Sec-Fetch-Site', 'cross-site').send({ name: 'x' });
    expect(res.status).toBe(403);
  });

  it('protège aussi les formulaires publics, la connexion et la déconnexion', async () => {
    for (const path of ['/api/contact-requests', '/api/auth/login', '/api/auth/logout', '/api/newsletter']) {
      const res = await request(app).post(path).set('Origin', EVIL).send({});
      expect(res.status).toBe(403);
    }
  });

  it('un formulaire public depuis le frontend atteint la validation (pas de 403)', async () => {
    const res = await request(app).post('/api/contact-requests').set('Origin', ALLOWED).send({});
    expect(res.status).toBe(422);
  });

  it('ne bloque pas les lectures, même avec une origine étrangère', async () => {
    const { cookie } = await userWithSession('admin');
    const res = await request(app).get('/api/admin/contacts').set('Cookie', cookie).set('Origin', EVIL);
    expect(res.status).toBe(200);
  });
});

describe('session : jeton uniquement par cookie HttpOnly', () => {
  it("ne renvoie pas le JWT dans le corps de la connexion, mais pose le cookie HttpOnly", async () => {
    await createAdmin({ email: 'nobody-token@inaref-test.com', password: 'mot-de-passe-solide-1' });
    const res = await request(app).post('/api/auth/login').set('Origin', ALLOWED).send({ email: 'nobody-token@inaref-test.com', password: 'mot-de-passe-solide-1' });
    expect(res.status).toBe(200);
    expect(res.body).not.toHaveProperty('token');
    expect(JSON.stringify(res.body)).not.toMatch(/eyJ[A-Za-z0-9_-]+\./);
    const setCookie = String(res.headers['set-cookie']?.[0]);
    expect(setCookie).toMatch(/^token=eyJ/);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
  });

  it("ignore l'en-tête Authorization: Bearer, même avec un jeton valide", async () => {
    const admin = await createAdmin({ email: 'bearer@inaref-test.com' });
    const token = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });
});
