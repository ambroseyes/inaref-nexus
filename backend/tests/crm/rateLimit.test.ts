import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';

afterAll(async () => {
  await resetDb();
  await disconnectDb();
});

describe('anti-spam des formulaires publics', () => {
  it('bloque le contact au-delà de 5 envois par minute et par IP, sans rien enregistrer en plus', async () => {
    const send = () => request(app).post('/api/contact-requests').send({ name: 'Spam', email: 'spam@example.com', message: 'x' });

    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await send()).status);

    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(statuses[5]).toBe(429);
    expect(await prisma.inboundRequest.count()).toBe(5);
  });
});
