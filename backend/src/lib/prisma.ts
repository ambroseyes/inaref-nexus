import { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';

// Évite de recréer une connexion à chaque hot-reload en dev (ts-node-dev).
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
