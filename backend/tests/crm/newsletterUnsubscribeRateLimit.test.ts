import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { signUnsubscribeToken } from '@/modules/newsletter/unsubscribeToken';
import { resetDb, disconnectDb } from '../helpers/db';

afterAll(async () => {
  await resetDb();
  await disconnectDb();
});

describe('anti-abus de la désinscription publique', () => {
  it('bloque au-delà de 5 appels par minute et par IP', async () => {
    const sub = await prisma.newsletterSubscriber.create({ data: { email: 'rl@example.com' } });
    const send = () => request(app).post('/api/newsletter/unsubscribe').send({ token: signUnsubscribeToken(sub.id) });

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await send()).status);

    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
  });
});
