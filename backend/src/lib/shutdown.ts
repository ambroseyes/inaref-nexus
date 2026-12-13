export interface ClosableServer {
  close(callback: (err?: Error) => void): unknown;
}

export interface Disconnectable {
  $disconnect(): Promise<void>;
}

export interface ShutdownDeps {
  server: ClosableServer;
  prisma: Disconnectable;
  exit: (code: number) => void;
  log?: (message: string) => void;
  timeoutMs?: number;
}

export const SHUTDOWN_TIMEOUT_MS = 10_000;

/** Arrêt propre : ferme le serveur HTTP, puis la base. Sortie forcée si cela dépasse le délai. */
export function createShutdown({ server, prisma, exit, log = console.log, timeoutMs = SHUTDOWN_TIMEOUT_MS }: ShutdownDeps) {
  let started = false;

  return async function shutdown(signal: string): Promise<void> {
    if (started) return;
    started = true;
    log(`${signal} reçu : arrêt en cours.`);

    const timer = setTimeout(() => {
      log(`Arrêt non terminé après ${timeoutMs} ms : sortie forcée.`);
      exit(1);
    }, timeoutMs);
    timer.unref();

    try {
      await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
      await prisma.$disconnect();
      clearTimeout(timer);
      log('Arrêt propre terminé.');
      exit(0);
    } catch (err) {
      clearTimeout(timer);
      log(`Erreur pendant l'arrêt : ${err instanceof Error ? err.message : String(err)}`);
      exit(1);
    }
  };
}
