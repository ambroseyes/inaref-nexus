import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '@/app';
import * as password from '@/lib/password';
import { prisma } from '@/lib/prisma';
import { createAppointmentSchema } from '@/modules/appointments/appointments.validation';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const SECRET = process.env.JWT_SECRET as string;

describe('login : temps de réponse et limites', () => {
  it('fait le même calcul bcrypt pour un email inconnu (pas d’énumération par le temps)', async () => {
    const dummy = jest.spyOn(password, 'verifyAgainstDummy');
    const real = jest.spyOn(password, 'verifyPassword');

    const res = await request(app).post('/api/auth/login').send({ email: 'inconnu-timing@inaref-test.com', password: 'nimporte-quoi' });

    expect(res.status).toBe(422);
    expect(dummy).toHaveBeenCalledTimes(1);
    expect(real).not.toHaveBeenCalled();
  });
});

describe('jeton de session', () => {
  it('refuse un jeton signé avec un autre algorithme que HS256', async () => {
    const admin = await createAdmin({ email: 'admin-alg@inaref-test.com', password: 'mot-de-passe-solide-1' });
    const hs512 = jwt.sign({ sub: admin.id, tokenVersion: admin.tokenVersion }, SECRET, { algorithm: 'HS512' });

    const res = await request(app).get('/api/auth/me').set('Cookie', `token=${hs512}`);

    expect(res.status).toBe(401);
  });

  it('refuse un jeton « alg: none »', async () => {
    const admin = await createAdmin({ email: 'admin-none@inaref-test.com', password: 'mot-de-passe-solide-1' });
    const none = jwt.sign({ sub: admin.id, tokenVersion: admin.tokenVersion }, '', { algorithm: 'none' });

    const res = await request(app).get('/api/auth/me').set('Cookie', `token=${none}`);

    expect(res.status).toBe(401);
  });

  it('accepte un jeton HS256 valide', async () => {
    const admin = await createAdmin({ email: 'admin-hs256@inaref-test.com', password: 'mot-de-passe-solide-1' });
    const ok = jwt.sign({ sub: admin.id, tokenVersion: admin.tokenVersion }, SECRET, { algorithm: 'HS256' });

    const res = await request(app).get('/api/auth/me').set('Cookie', `token=${ok}`);

    expect(res.status).toBe(200);
  });

  it('donne au cookie la durée réelle du jeton (12 h par défaut), pas 7 jours', async () => {
    await createAdmin({ email: 'admin-maxage@inaref-test.com', password: 'mot-de-passe-solide-1' });

    const res = await request(app).post('/api/auth/login').send({ email: 'admin-maxage@inaref-test.com', password: 'mot-de-passe-solide-1' });

    const maxAge = Number(/Max-Age=(\d+)/i.exec(String(res.headers['set-cookie']?.[0]))?.[1]);
    expect(maxAge).toBeGreaterThan(43_000);
    expect(maxAge).toBeLessThanOrEqual(43_200);
  });
});

describe('mot de passe : politique et réinitialisation', () => {
  it('refuse un nouveau mot de passe de moins de 12 caractères', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc', password: '12345678901' });

    expect(res.status).toBe(422);
    expect(res.body.errors.password[0]).toMatch(/12 caractères/);
  });

  it('répond pareil pour un compte inconnu et un compte connu, sans attendre l’envoi du mail', async () => {
    await createAdmin({ email: 'admin-forgot@inaref-test.com', password: 'mot-de-passe-solide-1' });

    const connu = await request(app).post('/api/auth/forgot-password').send({ email: 'admin-forgot@inaref-test.com' });
    const inconnu = await request(app).post('/api/auth/forgot-password').send({ email: 'personne-forgot@inaref-test.com' });

    expect(connu.status).toBe(inconnu.status);
    expect(connu.body).toEqual(inconnu.body);
  });
});

describe('rendez-vous publics : validation', () => {
  const valide = { patientName: 'Test Patient', patientPhone: '+212 600 000 000', service: 'Consultation' };

  it('accepte un rendez-vous valide avec une vraie date', async () => {
    const res = await request(app).post('/api/appointments').send({ ...valide, preferredDate: '2026-07-02', preferredTimeSlot: '09:00' });

    expect(res.status).toBe(201);
  });

  it.each([
    ['une date impossible', { preferredDate: '2026-02-31' }],
    ['une date mal formée', { preferredDate: '02/07/2026' }],
    ['une très longue chaîne à la place de la date', { preferredDate: 'a'.repeat(2000) }],
    ['un créneau trop long', { preferredTimeSlot: 'x'.repeat(51) }],
  ])('le schéma refuse %s (sans lever d’exception)', (_nom, extra) => {
    const result = createAppointmentSchema.safeParse({ ...valide, ...extra });

    expect(result.success).toBe(false);
  });

  it('feint le succès face aux robots (champ piège rempli) sans rien enregistrer', async () => {
    const res = await request(app).post('/api/appointments').send({ ...valide, website: 'http://spam.example' });

    expect(res.status).toBe(201);
    expect(res.body.reference).toEqual(expect.any(String));
    expect(res.body.website).toBeUndefined();
    expect(await prisma.appointment.count()).toBe(0);
    expect(await prisma.inboundRequest.count()).toBe(0);
    expect(await prisma.contact.count()).toBe(0);
  });

  it('accepte le champ piège vide, sans le passer à la base', async () => {
    const res = await request(app).post('/api/appointments').send({ ...valide, website: '' });

    expect(res.status).toBe(201);
    expect(res.body.website).toBeUndefined();
  });
});

describe('configuration', () => {
  function loadEnvWith(vars: Record<string, string>) {
    const saved = { ...process.env };
    Object.assign(process.env, vars);
    const exit = jest.spyOn(process, 'exit').mockImplementation(((code?: number) => {
      throw new Error(`exit:${code}`);
    }) as never);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      let loaded: unknown;
      jest.isolateModules(() => {
        loaded = require('@/config/env').env;
      });
      return { loaded, exit };
    } finally {
      process.env = saved;
    }
  }

  it('refuse de démarrer en production avec MAIL_DRIVER=log', () => {
    expect(() => loadEnvWith({ NODE_ENV: 'production', MAIL_DRIVER: 'log' })).toThrow('exit:1');
  });

  const MFA_KEY = 'ab'.repeat(32); // 64 caractères hexadécimaux, clé factice de test

  it('démarre en production avec MAIL_DRIVER=smtp et une clé de chiffrement MFA', () => {
    const { loaded } = loadEnvWith({ NODE_ENV: 'production', MAIL_DRIVER: 'smtp', MFA_ENCRYPTION_KEY: MFA_KEY });

    expect((loaded as { MAIL_DRIVER: string }).MAIL_DRIVER).toBe('smtp');
  });

  it('refuse de démarrer en production sans MFA_ENCRYPTION_KEY, ou avec une clé mal formée', () => {
    expect(() => loadEnvWith({ NODE_ENV: 'production', MAIL_DRIVER: 'smtp', MFA_ENCRYPTION_KEY: '' })).toThrow('exit:1');
    expect(() => loadEnvWith({ NODE_ENV: 'production', MAIL_DRIVER: 'smtp', MFA_ENCRYPTION_KEY: 'trop-courte' })).toThrow('exit:1');
  });

  it('n’active pas trust proxy par défaut et l’active à la valeur demandée', () => {
    expect(app.get('trust proxy')).toBe(false);

    let proxied: typeof app | undefined;
    const saved = process.env.TRUST_PROXY;
    process.env.TRUST_PROXY = '1';
    jest.isolateModules(() => {
      proxied = require('@/app').app;
    });
    process.env.TRUST_PROXY = saved;

    expect(proxied?.get('trust proxy')).toBe(1);
  });
});
