import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import * as audit from '@/lib/audit';
import { signUnsubscribeToken } from '@/modules/newsletter/unsubscribeToken';
import { resetDb, disconnectDb } from '../helpers/db';

// Le limiteur (5 req/min/IP) est couvert par newsletterUnsubscribeRateLimit.test.ts.
jest.mock('@/middleware/rateLimiters', () => ({
  ...jest.requireActual('@/middleware/rateLimiters'),
  publicWriteLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const URL_PATH = '/api/newsletter/unsubscribe';

describe('désinscription : atomicité avec l’audit', () => {
  it('annule la désinscription si l’audit échoue, et le lien reste utilisable', async () => {
    const sub = await prisma.newsletterSubscriber.create({ data: { email: 'atomic-news@example.com' } });
    const token = signUnsubscribeToken(sub.id);
    jest.spyOn(audit, 'recordAudit').mockRejectedValueOnce(new Error('audit indisponible'));

    const failed = await request(app).post(URL_PATH).send({ token });

    expect(failed.status).toBe(500);
    const unchanged = await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } });
    expect(unchanged.status).toBe('subscribed');
    expect(unchanged.unsubscribedAt).toBeNull();

    const retried = await request(app).post(URL_PATH).send({ token });

    expect(retried.status).toBe(200);
    expect((await prisma.newsletterSubscriber.findUniqueOrThrow({ where: { id: sub.id } })).status).toBe('unsubscribed');
    expect(await prisma.auditLog.count({ where: { action: 'newsletter.unsubscribe' } })).toBe(1);
  });
});
