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
  let url: URL;
  try {
    url = new URL(env.DATABASE_URL);
  } catch {
    // Message volontairement sans la valeur : l'URL contient le mot de passe.
    throw new Error('DATABASE_URL invalide : attendu mysql://utilisateur:motdepasse@hote:port/base');
  }
  if (url.protocol !== 'mysql:' && url.protocol !== 'mariadb:') {
    throw new Error(`DATABASE_URL : protocole « ${url.protocol} » non supporté (mysql: attendu)`);
  }
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: safeDecode(url.username),
    password: safeDecode(url.password),
    database: url.pathname.replace(/^\//, ''),
  });
  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new Error('DATABASE_URL : identifiants mal encodés (caractère « % » invalide)');
  }
}

export const prisma = global.__prisma ?? createClient();

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
