import request from 'supertest';
import { app } from '@/app';
import { prisma } from '@/lib/prisma';
import { hashResetToken } from '@/lib/resetToken';
import * as audit from '@/lib/audit';
import { resetDb, disconnectDb } from '../helpers/db';
import { createAdmin } from '../helpers/factories';

afterEach(async () => {
  jest.restoreAllMocks();
  await resetDb();
});
afterAll(disconnectDb);

const NEW_PASSWORD = 'un-nouveau-mot-de-passe-123';

async function adminWithResetToken(email: string, token: string) {
  const admin = await createAdmin({ email });
  await prisma.user.update({
    where: { id: admin.id },
    data: { passwordResetTokenHash: hashResetToken(token), passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  return admin;
}

describe('réinitialisation du mot de passe : atomicité avec l’audit', () => {
  it('annule tout si l’écriture de l’audit échoue : mot de passe, jeton et sessions inchangés', async () => {
    const admin = await adminWithResetToken('atomic-1@inaref-test.com', 'atomic-token-1');
    const before = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    jest.spyOn(audit, 'recordAudit').mockRejectedValueOnce(new Error('audit indisponible'));

    const res = await request(app).post('/api/auth/reset-password').send({ token: 'atomic-token-1', password: NEW_PASSWORD });

    expect(res.status).toBe(500);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(after.password).toBe(before.password);
    expect(after.tokenVersion).toBe(before.tokenVersion);
    expect(after.passwordResetTokenHash).toBe(before.passwordResetTokenHash);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset' } })).toBe(0);
  });

  it('le lien reste utilisable après un échec d’audit : le second essai aboutit et trace l’opération', async () => {
    const admin = await adminWithResetToken('atomic-2@inaref-test.com', 'atomic-token-2');
    jest.spyOn(audit, 'recordAudit').mockRejectedValueOnce(new Error('audit indisponible'));

    const failed = await request(app).post('/api/auth/reset-password').send({ token: 'atomic-token-2', password: NEW_PASSWORD });
    const retried = await request(app).post('/api/auth/reset-password').send({ token: 'atomic-token-2', password: NEW_PASSWORD });

    expect(failed.status).toBe(500);
    expect(retried.status).toBe(200);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(after.passwordResetTokenHash).toBeNull();
    expect(after.tokenVersion).toBe(admin.tokenVersion + 1);
    expect(await prisma.auditLog.count({ where: { action: 'auth.password_reset', userId: admin.id } })).toBe(1);
  });
});
