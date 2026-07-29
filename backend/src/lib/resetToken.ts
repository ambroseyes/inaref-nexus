import { randomBytes, createHash } from 'node:crypto';

const TOKEN_BYTES = 32;
const EXPIRY_MINUTES = 30;

export function generatePasswordResetToken() {
  const token = randomBytes(TOKEN_BYTES).toString('hex');

  return {
    token,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000),
  };
}

export function hashResetToken(token: string): string {
  // Hash déterministe (pas bcrypt) : nécessaire pour être indexable/recherchable en base,
  // comme le fait Sanctum pour ses tokens d'API. Le token brut n'est jamais stocké.
  return createHash('sha256').update(token).digest('hex');
}
