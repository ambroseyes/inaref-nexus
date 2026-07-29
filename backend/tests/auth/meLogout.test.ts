import request from 'supertest';
import { app } from '@/app';
import { signToken } from '@/lib/jwt';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';

afterEach(resetDb);
afterAll(disconnectDb);

describe('GET /api/auth/me', () => {
  it('returns the authenticated user', async () => {
    const admin = await createAdmin({ email: 'me@inaref-test.com' });
    const token = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(admin.id);
    expect(res.body.user.password).toBeUndefined();
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('rejects a token with an invalid signature', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');

    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('revokes the current token (and all sessions, by design)', async () => {
    const admin = await createAdmin({ email: 'logout@inaref-test.com' });
    const token = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });

    const logoutRes = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(204);

    const meRes = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(401);
  });

  it('clears the auth cookie', async () => {
    const admin = await createAdmin({ email: 'logout-cookie@inaref-test.com' });
    const token = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });

    const res = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);

    const cookie = res.headers['set-cookie']?.[0];
    expect(cookie).toMatch(/^token=;/); // valeur vidée
  });
});
