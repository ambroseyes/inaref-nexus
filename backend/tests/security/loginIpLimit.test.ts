import request from 'supertest';
import { app } from '@/app';
import { resetDb, disconnectDb } from '../helpers/db';

afterEach(resetDb);
afterAll(disconnectDb);

// Fichier dédié : le limiteur vit en mémoire pour tout le process de test, ce test l'épuise volontairement.
describe('login : limite par IP seule', () => {
  it('changer d’email ne contourne pas la limite (20 essais par minute et par IP)', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 22; i++) {
      const res = await request(app).post('/api/auth/login').send({ email: `rotation-${i}@inaref-test.com`, password: 'x' });
      statuses.push(res.status);
    }

    expect(statuses.slice(0, 20).every((s) => s === 422)).toBe(true);
    expect(statuses.slice(20)).toEqual([429, 429]);
  }, 60_000); // 20 comparaisons bcrypt (12 tours) : plus que les 5 s par défaut
});
