import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { signUnsubscribeToken } from '@/modules/newsletter/unsubscribeToken';
import { resetDb, disconnectDb } from '../helpers/db';

// Le limiteur (5 req/min/IP) est couvert par newsletterUnsubscribeRateLimit.test.ts.
jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  publicWriteLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

afterEach(resetDb);
afterAll(disconnectDb);

const URL_PATH = '/api/newsletter/unsubscribe';

async function subscribe(email = 'lecteur@example.com') {
  return prisma.newsletterSubscriber.create({ data: { email } });
}

describe('POST /api/newsletter/unsubscribe', () => {
  it("désinscrit l'abonné : statut, date, et une ligne d'audit sans donnée sensible", async () => {
    const sub = await subscribe();
    const token = signUnsubscribeToken(sub.id);

    const res = await request(app).post(URL_PATH).send({ token });

    expect(res.status).toBe(200);
    const after = await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } });
    expect(after.status).toBe('unsubscribed');
    expect(after.unsubscribedAt).toBeInstanceOf(Date);

    const logs = await prisma.auditLog.findMany({ where: { action: 'newsletter.unsubscribe' } });
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ userId: null, entity: 'newsletter', entityId: sub.id });
    const serialized = JSON.stringify(logs[0]);
    expect(serialized).not.toContain(sub.email);
    expect(serialized).not.toContain(token);
  });

  it('est idempotent : deuxième appel identique, date conservée, pas de second audit', async () => {
    const sub = await subscribe();
    const token = signUnsubscribeToken(sub.id);

    const first = await request(app).post(URL_PATH).send({ token });
    const dateAfterFirst = (await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).unsubscribedAt;
    const second = await request(app).post(URL_PATH).send({ token });

    expect(second.status).toBe(first.status);
    expect(second.body).toEqual(first.body);
    expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).unsubscribedAt).toEqual(dateAfterFirst);
    expect(await prisma.auditLog.count({ where: { action: 'newsletter.unsubscribe' } })).toBe(1);
  });

  it("répond pareil pour un jeton valide dont l'abonné n'existe pas (pas d'énumération) et n'audite rien", async () => {
    const sub = await subscribe();
    const known = await request(app).post(URL_PATH).send({ token: signUnsubscribeToken(sub.id) });
    const unknown = await request(app).post(URL_PATH).send({ token: signUnsubscribeToken('00000000-0000-4000-8000-000000000000') });

    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(await prisma.auditLog.count()).toBe(1);
  });

  it('refuse un jeton falsifié sans rien modifier, avec une erreur générique', async () => {
    const sub = await subscribe();
    const res = await request(app).post(URL_PATH).send({ token: `${sub.id}.${'A'.repeat(43)}` });

    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toContain(sub.email);
    expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).status).toBe('subscribed');
    expect(await prisma.auditLog.count()).toBe(0);
  });

  it('refuse une requête sans jeton ou avec un jeton démesuré (422)', async () => {
    expect((await request(app).post(URL_PATH).send({})).status).toBe(422);
    expect((await request(app).post(URL_PATH).send({ token: 'x'.repeat(2000) })).status).toBe(422);
  });

  it('le GET ne modifie jamais l’état (préchargement des clients mail)', async () => {
    const sub = await subscribe();
    const token = signUnsubscribeToken(sub.id);

    const res = await request(app).get(`${URL_PATH}?token=${token}`);

    expect(res.status).toBe(404);
    expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).status).toBe('subscribed');
  });

  it("après désinscription, le formulaire public ne réinscrit pas l'adresse", async () => {
    const sub = await subscribe();
    await request(app).post(URL_PATH).send({ token: signUnsubscribeToken(sub.id) });

    const res = await request(app).post('/api/newsletter').send({ email: sub.email });

    expect(res.status).toBe(200);
    expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).status).toBe('unsubscribed');
  });
});
