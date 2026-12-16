import request from 'supertest';
import { app } from '@/app';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin, createUser } from '../helpers/factories';

afterEach(resetDb);
afterAll(disconnectDb);

// Le rate limiter est indexé par email+IP et vit en mémoire pour tout le process de test :
// chaque test utilise un email unique pour ne pas polluer le budget des autres.

describe('POST /api/auth/login', () => {
  it('allows an admin to login with valid credentials', async () => {
    const admin = await createAdmin({ email: 'admin-valid@inaref-test.com', password: 'secret-password' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-valid@inaref-test.com', password: 'secret-password' });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(admin.id);
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.token).toBeUndefined(); // le jeton ne passe que par le cookie HttpOnly
  });

  it('sets an httpOnly cookie carrying the token', async () => {
    await createAdmin({ email: 'admin-cookie@inaref-test.com', password: 'secret-password' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-cookie@inaref-test.com', password: 'secret-password' });

    const cookie = res.headers['set-cookie']?.[0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it('authenticates via the cookie alone, without an Authorization header', async () => {
    await createAdmin({ email: 'admin-cookie-auth@inaref-test.com', password: 'secret-password' });

    const agent = request.agent(app); // conserve les cookies entre les requêtes, comme un navigateur

    await agent
      .post('/api/auth/login')
      .send({ email: 'admin-cookie-auth@inaref-test.com', password: 'secret-password' })
      .expect(200);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('admin-cookie-auth@inaref-test.com');
  });

  it('rejects a non-admin user even with valid credentials', async () => {
    await createUser({ email: 'user-not-admin@inaref-test.com', password: 'secret-password', role: 'user' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user-not-admin@inaref-test.com', password: 'secret-password' });

    expect(res.status).toBe(422);
  });

  it('rejects a wrong password', async () => {
    await createAdmin({ email: 'admin-wrongpass@inaref-test.com', password: 'secret-password' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-wrongpass@inaref-test.com', password: 'wrong-password' });

    expect(res.status).toBe(422);
  });

  it('rejects an unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody-unknown@inaref-test.com', password: 'whatever123' });

    expect(res.status).toBe(422);
  });

  it('returns the same generic error for unknown email and wrong password', async () => {
    await createAdmin({ email: 'admin-generic-check@inaref-test.com', password: 'secret-password' });

    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody-generic-check@inaref-test.com', password: 'whatever123' });

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-generic-check@inaref-test.com', password: 'wrong-password' });

    expect(unknown.body.errors.email).toEqual(wrongPassword.body.errors.email);
  });

  it('requires email and password', async () => {
    const res = await request(app).post('/api/auth/login').send({});

    expect(res.status).toBe(422);
    expect(res.body.errors).toHaveProperty('email');
    expect(res.body.errors).toHaveProperty('password');
  });

  it('rejects a password longer than 200 characters', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-long-password@inaref-test.com', password: 'x'.repeat(201) });

    expect(res.status).toBe(422);
    expect(res.body.errors).toHaveProperty('password');
  });

  it('rate limits after 5 attempts per email+ip', async () => {
    await createAdmin({ email: 'admin-ratelimit@inaref-test.com', password: 'secret-password' });

    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin-ratelimit@inaref-test.com', password: 'wrong-password' });
      expect(res.status).toBe(422);
    }

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin-ratelimit@inaref-test.com', password: 'wrong-password' });

    expect(res.status).toBe(429);
  });
});
