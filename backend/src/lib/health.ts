import { prisma } from '@/lib/prisma';

/** Durée de validité du dernier résultat de sonde : /up est public, la base n'est pas interrogée à chaque appel. */
export const HEALTH_CACHE_MS = 3000;
/** Délai au-delà duquel la sonde est considérée en échec (le SELECT 1 lui-même n'est pas annulable côté driver). */
export const HEALTH_TIMEOUT_MS = 2000;

let cached: { ok: boolean; at: number } | null = null;
let inFlight: Promise<boolean> | null = null;

async function probe(): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), HEALTH_TIMEOUT_MS);
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Indique si la base répond. Le résultat est mis en cache HEALTH_CACHE_MS et une sonde en cours est partagée :
 * au plus une requête SELECT 1 à la fois, même si des sondes bloquées s'accumulent côté driver.
 */
export async function isDatabaseHealthy(): Promise<boolean> {
  if (cached && Date.now() - cached.at <= HEALTH_CACHE_MS) return cached.ok;
  if (!inFlight) {
    inFlight = probe()
      .then((ok) => {
        cached = { ok, at: Date.now() };
        return ok;
      })
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}

/** Réservé aux tests. */
export function resetHealthCache(): void {
  cached = null;
  inFlight = null;
}
