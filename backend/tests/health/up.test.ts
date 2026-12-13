import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { disconnectDb } from '../helpers/db';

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
});
