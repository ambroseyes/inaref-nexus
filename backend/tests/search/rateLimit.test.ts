import request from 'supertest';
import { app } from '@/app';
import { disconnectDb } from '../helpers/db';

afterAll(disconnectDb);

describe('limite de débit de la recherche publique', () => {
  it('répond 429 après 30 requêtes par minute et par IP', async () => {
    const send = () => request(app).get('/api/search?q=cardio');

    const statuses: number[] = [];
    for (let i = 0; i < 31; i += 1) statuses.push((await send()).status);

    expect(statuses.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(statuses[30]).toBe(429);
  });
});
