import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { env } from '@/config/env';

const VERSION = 'v1';
const IV_BYTES = 12;

/** Clé dérivée de JWT_SECRET pour un usage précis : deux usages ne partagent jamais la même clé. */
function derive(label: string): Buffer {
  return Buffer.from(hkdfSync('sha256', env.JWT_SECRET, 'inaref-nexus', label, 32));
}

/** Clé AES-256 des secrets TOTP : clé dédiée si configurée (obligatoire en production), sinon dérivée. */
function encryptionKey(): Buffer {
  return env.MFA_ENCRYPTION_KEY ? Buffer.from(env.MFA_ENCRYPTION_KEY, 'hex') : derive('mfa-encryption');
}

/** Clé de signature des défis MFA : distincte de celle des sessions, un défi n'est jamais une session. */
export function mfaChallengeKey(): Buffer {
  return derive('mfa-challenge');
}

/** Chiffre un secret (AES-256-GCM, IV aléatoire). Format : v1.iv.tag.texte (base64url). */
export function encryptSecret(plain: string): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);

  return [VERSION, iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), data.toString('base64url')].join('.');
}

/** Déchiffre ; lève une erreur si le format, la clé ou l'intégrité ne correspondent pas (jamais de valeur partielle). */
export function decryptSecret(payload: string): string {
  const [version, iv, tag, data] = payload.split('.');
  if (version !== VERSION || !iv || !tag || !data) throw new Error('Secret MFA illisible.');

  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));

  return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8');
}

/** Empreinte HMAC d'un code de récupération (clé dérivée : une base volée ne permet pas de tester des codes hors ligne). */
export function hashRecoveryCode(code: string): string {
  const normalized = code.replace(/[\s-]/g, '').toUpperCase();

  return createHmac('sha256', derive('mfa-recovery')).update(normalized).digest('hex');
}
