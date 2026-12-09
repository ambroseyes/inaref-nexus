import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { env } from '@/config/env';
import { parseDatabaseUrl } from '@/lib/databaseUrl';

// Évite de recréer une connexion à chaque hot-reload en dev (ts-node-dev).
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Prisma 7 ne se connecte plus lui-même : il passe par un driver adapter. MySQL et MariaDB
// utilisent le même (le driver `mariadb`), configuré ici depuis DATABASE_URL.
function createClient(): PrismaClient {
  const adapter = new PrismaMariaDb(parseDatabaseUrl(env.DATABASE_URL));
  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma = global.__prisma ?? createClient();

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
