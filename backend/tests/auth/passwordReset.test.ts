import request from 'supertest';
import { app } from '@/app';
import { signToken } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';

jest.mock('@/notifications/mailer', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

import { sendResetPasswordEmail } from '@/notifications/mailer';

const sendResetPasswordEmailMock = sendResetPasswordEmail as jest.Mock;

afterEach(resetDb);
afterAll(disconnectDb);

describe('POST /api/auth/forgot-password', () => {
  it('sends a reset link for an existing account', async () => {
    const admin = await createAdmin({ email: 'forgot-1@inaref-test.com' });

    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'forgot-1@inaref-test.com' });

    expect(res.status).toBe(200);
    expect(sendResetPasswordEmailMock).toHaveBeenCalledTimes(1);
    expect(sendResetPasswordEmailMock.mock.calls[0][0]).toBe('forgot-1@inaref-test.com');

    const refreshed = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(refreshed.passwordResetTokenHash).not.toBeNull();
    expect(refreshed.passwordResetExpiresAt).not.toBeNull();
  });

  it('does not leak whether the account exists', async () => {
    const unknownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'forgot-unknown@inaref-test.com' });

    await createAdmin({ email: 'forgot-2@inaref-test.com' });
    const knownRes = await request(app).post('/api/auth/forgot-password').send({ email: 'forgot-2@inaref-test.com' });

    expect(unknownRes.status).toBe(200);
    expect(knownRes.status).toBe(200);
    expect(unknownRes.body.message).toBe(knownRes.body.message);
    expect(sendResetPasswordEmailMock).toHaveBeenCalledTimes(1); // seulement pour le compte existant
  });

  it('is rate limited after 3 attempts per email+ip', async () => {
    await createAdmin({ email: 'forgot-ratelimit@inaref-test.com' });

    for (let i = 0; i < 3; i++) {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'forgot-ratelimit@inaref-test.com' });
      expect(res.status).toBe(200);
    }

    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'forgot-ratelimit@inaref-test.com' });

    expect(res.status).toBe(429);
  });
});

describe('POST /api/auth/reset-password', () => {
  it('updates the password with a valid token and revokes existing sessions', async () => {
    const admin = await createAdmin({ email: 'reset-1@inaref-test.com', password: 'old-password' });
    const oldToken = signToken({ sub: admin.id, tokenVersion: admin.tokenVersion });

    await request(app).post('/api/auth/forgot-password').send({ email: 'reset-1@inaref-test.com' });
    const resetToken = sendResetPasswordEmailMock.mock.calls[0][1] as string;

    const resetRes = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: resetToken, password: 'brand-new-password' });
    expect(resetRes.status).toBe(200);

    // L'ancien token doit être révoqué.
    const meWithOldToken = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${oldToken}`);
    expect(meWithOldToken.status).toBe(401);

    // Et la connexion doit fonctionner avec le nouveau mot de passe.
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'reset-1@inaref-test.com', password: 'brand-new-password' });
    expect(loginRes.status).toBe(200);
  });

  it('rejects an invalid token', async () => {
    await createAdmin({ email: 'reset-invalid@inaref-test.com' });

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'not-a-real-token', password: 'brand-new-password' });

    expect(res.status).toBe(422);
  });

  it('rejects an expired token', async () => {
    const { hashResetToken } = jest.requireActual('@/lib/resetToken');

    await createAdmin({
      email: 'reset-expired@inaref-test.com',
    }).then((admin) =>
      prisma.user.update({
        where: { id: admin.id },
        data: {
          passwordResetTokenHash: hashResetToken('known-token'),
          passwordResetExpiresAt: new Date(Date.now() - 60 * 1000),
        },
      }),
    );

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'known-token', password: 'brand-new-password' });

    expect(res.status).toBe(422);
  });

  it('requires a password of at least 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'whatever', password: 'short' });

    expect(res.status).toBe(422);
    expect(res.body.errors).toHaveProperty('password');
  });
});
