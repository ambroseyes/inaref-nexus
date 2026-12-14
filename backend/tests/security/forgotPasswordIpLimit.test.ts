import request from 'supertest';
import { app } from '@/app';
import { resetDb, disconnectDb } from '../helpers/db';

jest.mock('@/notifications/mailer', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

afterEach(resetDb);
afterAll(disconnectDb);

// Fichier dédié : le limiteur vit en mémoire pour tout le process de test, ce test l'épuise volontairement.
describe('forgot-password : limite par IP seule', () => {
  it('changer d’email ne contourne pas la limite (10 demandes par minute et par IP)', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      const res = await request(app).post('/api/auth/forgot-password').send({ email: `rotation-${i}@inaref-test.com` });
      statuses.push(res.status);
    }

    expect(statuses.slice(0, 10).every((s) => s === 200)).toBe(true);
    expect(statuses.slice(10)).toEqual([429, 429]);
  });
});
