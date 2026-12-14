import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { hashResetToken } from '@/lib/resetToken';
import { verifyPassword } from '@/lib/password';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';

afterEach(resetDb);
afterAll(disconnectDb);

describe('réinitialisation du mot de passe : un lien ne sert qu’une fois, même en simultané', () => {
  it('deux requêtes simultanées avec le même jeton : une seule réussit, une seule trace, sessions révoquées une fois', async () => {
    const admin = await createAdmin({ email: 'concurrent-reset@inaref-test.com' });
    await prisma.user.update({
      where: { id: admin.id },
      data: { passwordResetTokenHash: hashResetToken('concurrent-token'), passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });

    const [first, second] = await Promise.all([
      request(app).post('/api/auth/reset-password').send({ token: 'concurrent-token', password: 'premier-mot-de-passe-123' }),
      request(app).post('/api/auth/reset-password').send({ token: 'concurrent-token', password: 'second-mot-de-passe-4567' }),
    ]);

    expect([first.status, second.status].sort()).toEqual([200, 422]);
    const winnerPassword = first.status === 200 ? 'premier-mot-de-passe-123' : 'second-mot-de-passe-4567';
    const after = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(await verifyPassword(winnerPassword, after.password)).toBe(true);
    expect(after.tokenVersion).toBe(admin.tokenVersion + 1);
    expect(after.passwordResetTokenHash).toBeNull();
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset', userId: admin.id } })).toBe(1);
  });
});
