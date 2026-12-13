import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '@/config/env';

// Clé dérivée de JWT_SECRET avec un contexte propre : un jeton de session (JWT) ou tout autre HMAC fait avec
// JWT_SECRET ne peut jamais valider un lien de désinscription, et inversement.
const KEY_CONTEXT = 'inaref:newsletter-unsubscribe:v1';
const TOKEN_FORMAT = /^[A-Za-z0-9-]{1,64}\.[A-Za-z0-9_-]{43}$/;

function derivedKey(): Buffer {
  return createHmac('sha256', env.JWT_SECRET).update(KEY_CONTEXT).digest();
}

function signature(subscriberId: string): string {
  return createHmac('sha256', derivedKey()).update(subscriberId).digest('base64url');
}

/**
 * Jeton `<id abonné>.<signature>` : l'adresse e-mail n'apparaît jamais dans l'URL.
 * Sans date d'expiration : un lien présent dans un ancien e-mail doit toujours permettre de se désinscrire.
 * Le seul effet d'un jeton est de désinscrire, ce qui est sans danger en cas de fuite.
 */
export function signUnsubscribeToken(subscriberId: string): string {
  return `${subscriberId}.${signature(subscriberId)}`;
}

/** Renvoie l'identifiant de l'abonné si le jeton est authentique, sinon null. */
export function verifyUnsubscribeToken(token: string): string | null {
  if (!TOKEN_FORMAT.test(token)) return null;

  const [subscriberId, given] = token.split('.') as [string, string];
  const expected = Buffer.from(signature(subscriberId));
  const actual = Buffer.from(given);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  return subscriberId;
}
