import type { User } from '@prisma/client';
import { decryptSecret, encryptSecret, hashRecoveryCode } from '@/lib/mfaCrypto';
import { toPublicUser } from '@/lib/serializers';

describe('chiffrement des secrets MFA', () => {
  it('chiffre puis déchiffre à l’identique, avec un IV différent à chaque fois', () => {
    const a = encryptSecret('JBSWY3DPEHPK3PXP');
    const b = encryptSecret('JBSWY3DPEHPK3PXP');
    expect(a).not.toBe(b);
    expect(a).not.toContain('JBSWY3DPEHPK3PXP');
    expect(decryptSecret(a)).toBe('JBSWY3DPEHPK3PXP');
  });

  it('refuse une valeur altérée ou mal formée', () => {
    const [v, iv, tag, data] = encryptSecret('secret').split('.');
    const flipped = `${data.slice(0, -2)}${data.endsWith('AA') ? 'BB' : 'AA'}`;
    expect(() => decryptSecret([v, iv, tag, flipped].join('.'))).toThrow();
    expect(() => decryptSecret('v1.a.b')).toThrow();
    expect(() => decryptSecret('v2.a.b.c')).toThrow();
  });
});

describe('empreinte des codes de récupération', () => {
  it('ignore casse, espaces et tirets, et ne ressemble pas au code', () => {
    const h = hashRecoveryCode('abcd-efgh-jklm-npqr');
    expect(hashRecoveryCode('ABCD EFGH JKLM NPQR')).toBe(h);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(hashRecoveryCode('abcd-efgh-jklm-npqs')).not.toBe(h);
  });
});

describe('toPublicUser : champs MFA', () => {
  const user = {
    id: 'u1', name: 'A', email: 'a@x.com', role: 'admin', isActive: true, password: 'h', passwordResetTokenHash: null,
    passwordResetExpiresAt: null, tokenVersion: 1, mfaSecretEnc: 'v1.x.y.z', mfaEnabledAt: new Date(), mfaLastStep: 5,
    mfaFailedAttempts: 2, mfaLockedUntil: new Date(), createdAt: new Date(), updatedAt: new Date(),
  } as unknown as User;

  it.each(['mfaSecretEnc', 'mfaLastStep', 'mfaFailedAttempts', 'mfaLockedUntil', 'mfaEnabledAt'])('n’expose jamais %s', (field) => {
    expect(toPublicUser(user)).not.toHaveProperty(field);
  });

  it('expose seulement un booléen mfaEnabled', () => {
    expect(toPublicUser(user)).toMatchObject({ mfaEnabled: true });
    expect(toPublicUser({ ...user, mfaEnabledAt: null } as User)).toMatchObject({ mfaEnabled: false });
  });
});
