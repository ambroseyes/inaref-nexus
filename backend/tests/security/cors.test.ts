import request from 'supertest';
import { app } from '@/app';
import { env } from '@/config/env';
import { disconnectDb } from '../helpers/db';

afterAll(disconnectDb);

describe('CORS', () => {
  it('autorise l’origine du front (sans chemin ni barre finale) avec les cookies', async () => {
    const origin = new URL(env.FRONTEND_URL).origin;

    const res = await request(app).get('/up').set('Origin', origin);

    expect(res.headers['access-control-allow-origin']).toBe(origin);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('n’autorise pas une autre origine', async () => {
    const res = await request(app).get('/up').set('Origin', 'https://autre-site.example');

    expect(res.headers['access-control-allow-origin']).not.toBe('https://autre-site.example');
  });
});
