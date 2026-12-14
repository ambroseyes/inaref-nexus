import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { hashResetToken } from '@/lib/resetToken';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin, createUser } from '../helpers/factories';

jest.mock('@/notifications/mailer', () => ({
  sendResetPasswordEmail: jest.fn(),
}));

import { sendResetPasswordEmail } from '@/notifications/mailer';

const sendResetPasswordEmailMock = sendResetPasswordEmail as jest.Mock;

afterEach(resetDb);
afterAll(disconnectDb);

// Moins de 10 appels à forgot-password dans ce fichier : le limiteur par IP vit en mémoire pour tout le process.

async function setResetToken(userId: string, token: string, expiresAt = new Date(Date.now() + 60 * 60 * 1000)) {
  await prisma.user.update({
    where: { id: userId },
    data: { passwordResetTokenHash: hashResetToken(token), passwordResetExpiresAt: expiresAt },
  });
}

describe('audit : demande de réinitialisation', () => {
  it('trace la demande avec le userId quand le compte existe', async () => {
    const admin = await createAdmin({ email: 'audit-forgot-1@inaref-test.com' });

    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'audit-forgot-1@inaref-test.com' });

    expect(res.status).toBe(200);
    const logs = await prisma.auditLog.findMany({ where: { action: 'auth.password_reset_requested' } });
    expect(logs).toHaveLength(1);
    expect(logs[0].userId).toBe(admin.id);
    expect(logs[0].entity).toBe('user');
  });

  it('trace aussi la demande pour un compte inconnu, sans userId, avec la même réponse HTTP', async () => {
    await createAdmin({ email: 'audit-forgot-known@inaref-test.com' });

    const knownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'audit-forgot-known@inaref-test.com' });
    const unknownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'audit-forgot-unknown@inaref-test.com' });

    expect(unknownRes.status).toBe(knownRes.status);
    expect(unknownRes.body).toEqual(knownRes.body);

    const logs = await prisma.auditLog.findMany({ where: { action: 'auth.password_reset_requested' } });
    expect(logs).toHaveLength(2);
    expect(logs.filter((l) => l.userId === null)).toHaveLength(1);
  });

  it("n'enregistre ni l'email d'un compte inconnu ni un jeton dans l'audit", async () => {
    await createAdmin({ email: 'audit-forgot-secret@inaref-test.com' });
    await request(app).post('/api/auth/forgot-password').send({ email: 'audit-forgot-secret@inaref-test.com' });
    await request(app).post('/api/auth/forgot-password').send({ email: 'audit-forgot-ghost@inaref-test.com' });

    const token = sendResetPasswordEmailMock.mock.calls[0][1] as string;
    const dump = JSON.stringify(await prisma.auditLog.findMany());

    expect(dump).not.toContain(token);
    expect(dump).not.toContain(hashResetToken(token));
    expect(dump).not.toContain('audit-forgot-ghost');
  });
});

describe('audit : réinitialisation effective', () => {
  it('trace auth.password_reset sans jamais écrire le jeton', async () => {
    const admin = await createAdmin({ email: 'audit-reset-1@inaref-test.com' });
    await setResetToken(admin.id, 'audit-known-token');

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'audit-known-token', password: 'brand-new-password' });

    expect(res.status).toBe(200);
    const logs = await prisma.auditLog.findMany({ where: { action: 'auth.password_reset' } });
    expect(logs).toHaveLength(1);
    expect(logs[0].userId).toBe(admin.id);
    expect(logs[0].entityId).toBe(admin.id);

    const dump = JSON.stringify(await prisma.auditLog.findMany());
    expect(dump).not.toContain('audit-known-token');
    expect(dump).not.toContain(hashResetToken('audit-known-token'));
    expect(dump).not.toContain('brand-new-password');
  });

  it('ne trace rien quand le jeton est expiré', async () => {
    const admin = await createAdmin({ email: 'audit-reset-expired@inaref-test.com' });
    await setResetToken(admin.id, 'expired-token', new Date(Date.now() - 60 * 1000));

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'expired-token', password: 'brand-new-password' });

    expect(res.status).toBe(422);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset' } })).toBe(0);
  });

  it('ne trace rien quand le jeton est invalide', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'unknown-token', password: 'brand-new-password' });

    expect(res.status).toBe(422);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset' } })).toBe(0);
  });
});

describe('reset-password : compte désactivé', () => {
  it('refuse la réinitialisation et laisse le mot de passe intact', async () => {
    const user = await createUser({
      email: 'audit-reset-inactive@inaref-test.com',
      role: 'admin',
      password: 'old-password-123',
      isActive: false,
    });
    await setResetToken(user.id, 'inactive-token');

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'inactive-token', password: 'brand-new-password' });

    expect(res.status).toBe(422);
    const refreshed = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(refreshed.password).toBe(user.password);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset' } })).toBe(0);
  });
});
