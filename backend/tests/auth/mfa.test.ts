import request from 'supertest';
import * as OTPAuth from 'otpauth';
import { app } from '@/app';
import { env } from '@/config/env';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/jwt';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin, createUser } from '../helpers/factories';
import { userWithSession } from '../helpers/auth';

// Les limiteurs par IP/e-mail sont couverts ailleurs ; ici ils gêneraient les scénarios enchaînés.
jest.mock('@/middleware/rateLimiters', () => {
  const pass = (_req: unknown, _res: unknown, next: () => void) => next();
  return { ...jest.requireActual('@/middleware/rateLimiters'), loginIpLimiter: pass, loginLimiter: pass, mfaIpLimiter: pass };
});

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const PASSWORD = 'mot-de-passe-solide-1';
const STEP_MS = 30_000;

const codeFor = (secret: string, offsetSteps = 0) =>
  new OTPAuth.TOTP({ secret: OTPAuth.Secret.fromBase32(secret), digits: 6, period: 30, algorithm: 'SHA1' }).generate({ timestamp: Date.now() + offsetSteps * STEP_MS });

const login = (email: string) => request(app).post('/api/auth/login').send({ email, password: PASSWORD });
const cookiesOf = (res: request.Response): string[] => (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
const hasSessionCookie = (res: request.Response) => cookiesOf(res).some((c) => /^token=eyJ/.test(c));
const sessionCookieOf = (res: request.Response) => String(cookiesOf(res).find((c) => /^token=eyJ/.test(c))).split(';')[0];

/** Crée un administrateur et active la MFA via l'API ; renvoie secret, codes de récupération et courriel. */
async function adminWithMfa() {
  const admin = await createAdmin({ email: `mfa${Date.now()}${Math.floor(Math.random() * 1e6)}@inaref-test.com`, password: PASSWORD });
  const first = await login(admin.email);
  const cookie = sessionCookieOf(first);
  const setup = await request(app).post('/api/auth/mfa/setup').set('Cookie', cookie).send({});
  const secret = setup.body.secret as string;
  const enable = await request(app).post('/api/auth/mfa/enable').set('Cookie', cookie).send({ code: codeFor(secret) });
  return { admin, secret, recoveryCodes: enable.body.recoveryCodes as string[], cookie, setup, enable };
}

describe('enrôlement', () => {
  it('setup renvoie un secret et une URL otpauth, sans activer la MFA ; le secret est chiffré en base', async () => {
    const admin = await createAdmin({ email: 'enrol@inaref-test.com', password: PASSWORD });
    const cookie = sessionCookieOf(await login(admin.email));
    const res = await request(app).post('/api/auth/mfa/setup').set('Cookie', cookie).send({});
    expect(res.status).toBe(200);
    expect(res.body.secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(res.body.otpauthUrl).toMatch(/^otpauth:\/\/totp\/.+secret=/);
    expect(res.body.otpauthUrl).toContain(encodeURIComponent(env.MFA_ISSUER));
    const row = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(row.mfaEnabledAt).toBeNull();
    expect(row.mfaSecretEnc).toBeTruthy();
    expect(row.mfaSecretEnc).not.toContain(res.body.secret);
  });

  it('enable refuse un code faux, accepte un code juste et renvoie 10 codes de récupération (empreintes seules en base)', async () => {
    const admin = await createAdmin({ email: 'enable@inaref-test.com', password: PASSWORD });
    const cookie = sessionCookieOf(await login(admin.email));
    const { body } = await request(app).post('/api/auth/mfa/setup').set('Cookie', cookie).send({});
    const bad = await request(app).post('/api/auth/mfa/enable').set('Cookie', cookie).send({ code: '000000' });
    expect(bad.status).toBe(422);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).mfaEnabledAt).toBeNull();

    const ok = await request(app).post('/api/auth/mfa/enable').set('Cookie', cookie).send({ code: codeFor(body.secret) });
    expect(ok.status).toBe(200);
    expect(ok.body.recoveryCodes).toHaveLength(10);
    for (const c of ok.body.recoveryCodes) expect(c).toMatch(/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/);
    const stored = await prisma.mfaRecoveryCode.findMany({ where: { userId: admin.id } });
    expect(stored).toHaveLength(10);
    expect(JSON.stringify(stored)).not.toContain(ok.body.recoveryCodes[0].replace(/-/g, ''));
    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.body.user.mfaEnabled).toBe(true);
    expect(JSON.stringify(me.body)).not.toMatch(/mfaSecretEnc|mfaLastStep|"v1\./);
  });

  it('refuse un nouvel enrôlement quand la MFA est déjà active, et exige une session', async () => {
    const { cookie } = await adminWithMfa();
    expect((await request(app).post('/api/auth/mfa/setup').set('Cookie', cookie).send({})).status).toBe(409);
    expect((await request(app).post('/api/auth/mfa/setup').send({})).status).toBe(401);
    expect((await request(app).post('/api/auth/mfa/enable').send({ code: '123456' })).status).toBe(401);
  });

  it('refuse l’enrôlement aux comptes qui ne sont pas du personnel', async () => {
    const { cookie } = await userWithSession('user');
    expect((await request(app).post('/api/auth/mfa/setup').set('Cookie', cookie).send({})).status).toBe(403);
  });
});

describe('connexion avec MFA', () => {
  it('le mot de passe seul ne donne aucune session : défi renvoyé, pas de cookie, défi inutilisable comme session', async () => {
    const { admin } = await adminWithMfa();
    const res = await login(admin.email);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ mfaRequired: true });
    expect(typeof res.body.challenge).toBe('string');
    expect(res.body.user).toBeUndefined();
    expect(hasSessionCookie(res)).toBe(false);
    const asSession = await request(app).get('/api/auth/me').set('Cookie', `token=${res.body.challenge}`);
    expect(asSession.status).toBe(401);
    expect((await request(app).get('/api/admin/contacts').set('Cookie', `token=${res.body.challenge}`)).status).toBe(401);
  });

  it('un code juste ouvre la session ; un code faux est refusé avec un message générique', async () => {
    const { admin, secret } = await adminWithMfa();
    const { body } = await login(admin.email);
    const bad = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: '000000' });
    expect(bad.status).toBe(422);
    expect(hasSessionCookie(bad)).toBe(false);

    const ok = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: codeFor(secret, 1) });
    expect(ok.status).toBe(200);
    expect(hasSessionCookie(ok)).toBe(true);
    expect(ok.body.user.email).toBe(admin.email);
    expect(ok.body.token).toBeUndefined();
    const me = await request(app).get('/api/auth/me').set('Cookie', sessionCookieOf(ok));
    expect(me.status).toBe(200);
  });

  it('rejeu : un code déjà utilisé est refusé, le pas suivant est accepté', async () => {
    const { admin, secret } = await adminWithMfa(); // enable a consommé le pas courant
    const c1 = (await login(admin.email)).body.challenge;
    const replay = await request(app).post('/api/auth/mfa/verify').send({ challenge: c1, code: codeFor(secret, 0) });
    expect(replay.status).toBe(422);
    const next = await request(app).post('/api/auth/mfa/verify').send({ challenge: c1, code: codeFor(secret, 1) });
    expect(next.status).toBe(200);
    const c2 = (await login(admin.email)).body.challenge;
    expect((await request(app).post('/api/auth/mfa/verify').send({ challenge: c2, code: codeFor(secret, 1) })).status).toBe(422);
  });

  it('défi invalide, falsifié ou d’un autre usage : refusé', async () => {
    const { admin, secret } = await adminWithMfa();
    const sessionJwt = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });
    for (const challenge of ['n-importe-quoi-n-importe-quoi', sessionJwt]) {
      const res = await request(app).post('/api/auth/mfa/verify').send({ challenge, code: codeFor(secret, 1) });
      expect([401, 422]).toContain(res.status);
      expect(hasSessionCookie(res)).toBe(false);
    }
  });

  it('un défi n’est plus valable si le compte est désactivé ou si ses sessions sont révoquées', async () => {
    const { admin, secret } = await adminWithMfa();
    const { body } = await login(admin.email);
    await prisma.user.update({ where: { id: admin.id }, data: { tokenVersion: { increment: 1 } } });
    const res = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: codeFor(secret, 1) });
    expect(hasSessionCookie(res)).toBe(false);
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});

describe('pannes d’infrastructure', () => {
  it('une panne de base pendant la vérification n’est pas déguisée en « connexion expirée »', async () => {
    const { admin, secret } = await adminWithMfa();
    const { body } = await login(admin.email);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(prisma.user, 'findUnique').mockRejectedValueOnce(new Error('connexion à la base perdue'));
    const res = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: codeFor(secret, 1) });
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('expiré');
    expect(hasSessionCookie(res)).toBe(false);
  });
});

describe('anti-force brute', () => {
  it('verrouille après 5 échecs, même avec le bon code, puis déverrouille à l’échéance', async () => {
    const { admin, secret } = await adminWithMfa();
    const { body } = await login(admin.email);
    for (let i = 0; i < 5; i += 1) {
      expect((await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: '000000' })).status).toBe(422);
    }
    const locked = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: codeFor(secret, 1) });
    expect(locked.status).toBe(429);
    expect(hasSessionCookie(locked)).toBe(false);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).mfaLockedUntil).not.toBeNull();
    expect(await prisma.auditLog.count({ where: { action: 'auth.mfa_locked', userId: admin.id } })).toBe(1);

    await prisma.user.update({ where: { id: admin.id }, data: { mfaLockedUntil: new Date(Date.now() - 1000) } });
    const ok = await request(app).post('/api/auth/mfa/verify').send({ challenge: body.challenge, code: codeFor(secret, 1) });
    expect(ok.status).toBe(200);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).mfaFailedAttempts).toBe(0);
  });

  it('un échec isolé n’est pas conservé indéfiniment : le compteur repart de zéro après un succès', async () => {
    const { admin, secret } = await adminWithMfa();
    const c1 = (await login(admin.email)).body.challenge;
    await request(app).post('/api/auth/mfa/verify').send({ challenge: c1, code: '000000' });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).mfaFailedAttempts).toBe(1);
    await request(app).post('/api/auth/mfa/verify').send({ challenge: c1, code: codeFor(secret, 1) });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })).mfaFailedAttempts).toBe(0);
  });
});

describe('codes de récupération', () => {
  it('un code de récupération ouvre la session une seule fois', async () => {
    const { admin, recoveryCodes } = await adminWithMfa();
    const c1 = (await login(admin.email)).body.challenge;
    const ok = await request(app).post('/api/auth/mfa/verify').send({ challenge: c1, recoveryCode: recoveryCodes[0].toLowerCase() });
    expect(ok.status).toBe(200);
    expect(hasSessionCookie(ok)).toBe(true);
    const c2 = (await login(admin.email)).body.challenge;
    const again = await request(app).post('/api/auth/mfa/verify').send({ challenge: c2, recoveryCode: recoveryCodes[0] });
    expect(again.status).toBe(422);
    const other = await request(app).post('/api/auth/mfa/verify').send({ challenge: c2, recoveryCode: recoveryCodes[1] });
    expect(other.status).toBe(200);
    expect(await prisma.auditLog.count({ where: { action: 'auth.mfa_recovery_used', userId: admin.id } })).toBe(2);
  });

  it('la régénération invalide les anciens codes et exige un code TOTP valide', async () => {
    const { admin, secret, recoveryCodes, cookie } = await adminWithMfa();
    const denied = await request(app).post('/api/auth/mfa/recovery-codes').set('Cookie', cookie).send({ code: '000000' });
    expect(denied.status).toBe(422);
    const res = await request(app).post('/api/auth/mfa/recovery-codes').set('Cookie', cookie).send({ code: codeFor(secret, 1) });
    expect(res.status).toBe(200);
    expect(res.body.recoveryCodes).toHaveLength(10);
    const c = (await login(admin.email)).body.challenge;
    expect((await request(app).post('/api/auth/mfa/verify').send({ challenge: c, recoveryCode: recoveryCodes[2] })).status).toBe(422);
    expect((await request(app).post('/api/auth/mfa/verify').send({ challenge: c, recoveryCode: res.body.recoveryCodes[0] })).status).toBe(200);
  });
});

describe('désactivation et récupération contrôlée', () => {
  it('disable exige mot de passe ET facteur, révoque les sessions, et la connexion redevient simple', async () => {
    const { admin, secret, cookie } = await adminWithMfa();
    const noPass = await request(app).post('/api/auth/mfa/disable').set('Cookie', cookie).send({ password: 'faux-mot-de-passe-1', code: codeFor(secret, 1) });
    expect(noPass.status).toBe(422);
    const noCode = await request(app).post('/api/auth/mfa/disable').set('Cookie', cookie).send({ password: PASSWORD, code: '000000' });
    expect(noCode.status).toBe(422);
    const ok = await request(app).post('/api/auth/mfa/disable').set('Cookie', cookie).send({ password: PASSWORD, code: codeFor(secret, 1) });
    expect(ok.status).toBe(204);
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
    const row = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(row).toMatchObject({ mfaEnabledAt: null, mfaSecretEnc: null });
    expect(await prisma.mfaRecoveryCode.count({ where: { userId: admin.id } })).toBe(0);
    const again = await login(admin.email);
    expect(again.body.mfaRequired).toBeUndefined();
    expect(hasSessionCookie(again)).toBe(true);
  });

  it('un administrateur réinitialise la MFA d’un collègue : facteur effacé, sessions révoquées, action auditée', async () => {
    const target = await adminWithMfa();
    const boss = await userWithSession('admin');
    const res = await request(app).post(`/api/admin/users/${target.admin.id}/mfa/reset`).set('Cookie', boss.cookie).send({});
    expect(res.status).toBe(204);
    const row = await prisma.user.findUniqueOrThrow({ where: { id: target.admin.id } });
    expect(row).toMatchObject({ mfaEnabledAt: null, mfaSecretEnc: null, mfaFailedAttempts: 0 });
    expect(row.tokenVersion).toBeGreaterThan(target.admin.tokenVersion);
    expect((await request(app).get('/api/auth/me').set('Cookie', target.cookie)).status).toBe(401);
    const audit = await prisma.auditLog.findFirstOrThrow({ where: { action: 'user.mfa_reset' } });
    expect(audit).toMatchObject({ userId: boss.user.id, entityId: target.admin.id });
  });

  it('réinitialisation : réservée à users:manage, jamais sur soi-même, 404 si inconnu', async () => {
    const target = await adminWithMfa();
    const editor = await userWithSession('editor');
    expect((await request(app).post(`/api/admin/users/${target.admin.id}/mfa/reset`).set('Cookie', editor.cookie).send({})).status).toBe(403);
    const boss = await userWithSession('admin');
    expect((await request(app).post(`/api/admin/users/${boss.user.id}/mfa/reset`).set('Cookie', boss.cookie).send({})).status).toBe(422);
    expect((await request(app).post('/api/admin/users/inconnu/mfa/reset').set('Cookie', boss.cookie).send({})).status).toBe(404);
  });
});

describe('MFA obligatoire pour le personnel (MFA_REQUIRED_FOR_STAFF)', () => {
  const requireMfa = () => jest.replaceProperty(env, 'MFA_REQUIRED_FOR_STAFF', true);

  it('sans facteur, la connexion ne donne pas de session : enrôlement exigé par un défi dédié', async () => {
    requireMfa();
    const admin = await createAdmin({ email: 'req@inaref-test.com', password: PASSWORD });
    const res = await login(admin.email);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ mfaEnrollmentRequired: true });
    expect(hasSessionCookie(res)).toBe(false);
    expect((await request(app).get('/api/admin/contacts').set('Cookie', `token=${res.body.challenge}`)).status).toBe(401);
    // Un défi d'enrôlement ne sert pas à valider un second facteur, et inversement.
    expect((await request(app).post('/api/auth/mfa/verify').send({ challenge: res.body.challenge, code: '123456' })).status).toBeGreaterThanOrEqual(400);
  });

  it('l’enrôlement par défi active la MFA puis ouvre la session', async () => {
    requireMfa();
    const admin = await createAdmin({ email: 'req2@inaref-test.com', password: PASSWORD });
    const { body } = await login(admin.email);
    const setup = await request(app).post('/api/auth/mfa/setup').send({ challenge: body.challenge });
    expect(setup.status).toBe(200);
    const bad = await request(app).post('/api/auth/mfa/enable').send({ challenge: body.challenge, code: '000000' });
    expect(bad.status).toBe(422);
    expect(hasSessionCookie(bad)).toBe(false);
    const ok = await request(app).post('/api/auth/mfa/enable').send({ challenge: body.challenge, code: codeFor(setup.body.secret) });
    expect(ok.status).toBe(200);
    expect(ok.body.recoveryCodes).toHaveLength(10);
    expect(hasSessionCookie(ok)).toBe(true);
    expect((await request(app).get('/api/auth/me').set('Cookie', sessionCookieOf(ok))).status).toBe(200);
  });

  it('la désactivation est interdite tant que la MFA est obligatoire', async () => {
    const { secret, cookie } = await adminWithMfa(); // enrôlé AVANT que la MFA ne devienne obligatoire
    requireMfa();
    const res = await request(app).post('/api/auth/mfa/disable').set('Cookie', cookie).send({ password: PASSWORD, code: codeFor(secret, 1) });
    expect(res.status).toBe(403);
  });
});

describe('comptes hors personnel', () => {
  it('un compte public avec MFA obligatoire reste refusé comme avant', async () => {
    const user = await createUser({ email: 'public@inaref-test.com', password: PASSWORD, role: 'user' });
    const res = await login(user.email);
    expect(res.status).toBe(422);
  });
});
