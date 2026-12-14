import request from 'supertest';
import { app } from '@/app';
import { HEALTH_RATE_LIMIT } from '@/middleware/healthLimiter';
import { disconnectDb } from '../helpers/db';

afterAll(disconnectDb);

// Fichier dédié : le limiteur vit en mémoire pour tout le process de test, ce test l'épuise volontairement.
describe('limite de débit de /up', () => {
  it('répond 429 au-delà du plafond par minute et par IP', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < HEALTH_RATE_LIMIT + 1; i += 1) statuses.push((await request(app).get('/up')).status);

    expect(statuses.slice(0, HEALTH_RATE_LIMIT).every((s) => s === 200)).toBe(true);
    expect(statuses[HEALTH_RATE_LIMIT]).toBe(429);
  }, 30_000);
});
