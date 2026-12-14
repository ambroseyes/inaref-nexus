import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetHealthCache, HEALTH_CACHE_MS } from '@/lib/health';
import { disconnectDb } from '../helpers/db';

beforeEach(resetHealthCache);
afterEach(() => jest.restoreAllMocks());
afterAll(disconnectDb);

describe('GET /up', () => {
  it('répond 200 quand la base répond', async () => {
    const res = await request(app).get('/up');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('répond 503 sans détail quand la requête échoue', async () => {
    jest.spyOn(prisma, '$queryRaw').mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:3306'));

    const res = await request(app).get('/up');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'unavailable' });
  });

  it('ne sonde la base qu’une fois pendant la durée du cache', async () => {
    const spy = jest.spyOn(prisma, '$queryRaw');

    for (let i = 0; i < 5; i += 1) {
      expect((await request(app).get('/up')).status).toBe(200);
    }

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('partage une sonde en cours entre requêtes simultanées', async () => {
    const spy = jest.spyOn(prisma, '$queryRaw');

    const results = await Promise.all(Array.from({ length: 5 }, () => request(app).get('/up')));

    expect(results.every((r) => r.status === 200)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('sonde de nouveau la base une fois le cache expiré', async () => {
    const spy = jest.spyOn(prisma, '$queryRaw');
    const now = jest.spyOn(Date, 'now');
    now.mockReturnValue(1_000_000);
    await request(app).get('/up');

    now.mockReturnValue(1_000_000 + HEALTH_CACHE_MS + 1);
    await request(app).get('/up');

    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('répond 503 sans attendre indéfiniment une sonde bloquée', async () => {
    jest.spyOn(prisma, '$queryRaw').mockImplementation(() => new Promise(() => undefined) as never);

    const res = await request(app).get('/up');

    expect(res.status).toBe(503);
  }, 10_000);
});
