import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { env } from '@/config/env';

// Évite de recréer une connexion à chaque hot-reload en dev (ts-node-dev).
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Prisma 7 ne se connecte plus lui-même : il passe par un driver adapter. MySQL et MariaDB
// utilisent le même (le driver `mariadb`), configuré ici depuis DATABASE_URL.
function createClient(): PrismaClient {
  const url = new URL(env.DATABASE_URL);
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
  });
  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma = global.__prisma ?? createClient();

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
