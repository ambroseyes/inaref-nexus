import jwt from 'jsonwebtoken';
import { AppError } from '@/lib/AppError';
import { mfaChallengeKey } from '@/lib/mfaCrypto';

const ALGORITHM = 'HS256' as const;
const CHALLENGE_TTL_SECONDS = 5 * 60;

/** `mfa` : second facteur à fournir. `mfa-enroll` : enrôlement obligatoire avant toute session. */
export type ChallengePurpose = 'mfa' | 'mfa-enroll';

export interface ChallengePayload {
  sub: string;
  tokenVersion: number;
  purpose: ChallengePurpose;
}

const EXPIRED = { challenge: ['La connexion a expiré. Recommencez depuis le mot de passe.'] };

/**
 * Défi de connexion : preuve que le mot de passe a été validé, valable 5 minutes. Signé avec une clé dérivée distincte
 * de celle des sessions : il ne peut jamais être accepté comme cookie de session (la signature ne correspond pas).
 */
export function signChallenge(payload: ChallengePayload): string {
  return jwt.sign(payload, mfaChallengeKey(), { algorithm: ALGORITHM, expiresIn: CHALLENGE_TTL_SECONDS });
}

export function verifyChallenge(token: string, purpose: ChallengePurpose): ChallengePayload {
  try {
    const payload = jwt.verify(token, mfaChallengeKey(), { algorithms: [ALGORITHM] }) as ChallengePayload;
    if (payload.purpose !== purpose || typeof payload.sub !== 'string') throw new Error('mauvais usage');

    return payload;
  } catch {
    throw AppError.validation(EXPIRED);
  }
}
