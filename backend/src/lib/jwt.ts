import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '@/config/env';

// Algorithme imposé à la signature ET à la vérification : jamais celui annoncé par le jeton.
const ALGORITHM = 'HS256' as const;

export interface JwtPayload {
  sub: string; // user id
  tokenVersion: number;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] }) as JwtPayload;
}
