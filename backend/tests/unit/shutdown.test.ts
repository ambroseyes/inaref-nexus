import { createShutdown } from '@/lib/shutdown';

function setup(overrides: { closeError?: Error; hang?: boolean; disconnectError?: Error } = {}) {
  const exit = jest.fn();
  const log = jest.fn();
  const server = {
    close: jest.fn((cb: (err?: Error) => void) => {
      if (!overrides.hang) cb(overrides.closeError);
    }),
  };
  const prisma = {
    $disconnect: jest.fn(async () => {
      if (overrides.disconnectError) throw overrides.disconnectError;
    }),
  };
  return { exit, log, server, prisma };
}

describe('createShutdown', () => {
  it('ferme le serveur puis la base, et sort avec 0', async () => {
    const { exit, log, server, prisma } = setup();

    await createShutdown({ server, prisma, exit, log })('SIGTERM');

    expect(server.close).toHaveBeenCalledTimes(1);
    expect(prisma.$disconnect).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(0);
  });

  it("ignore un second signal pendant l'arrêt", async () => {
    const { exit, log, server, prisma } = setup();
    const shutdown = createShutdown({ server, prisma, exit, log });

    await shutdown('SIGTERM');
    await shutdown('SIGINT');

    expect(server.close).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it('sort avec 1 si la fermeture du serveur échoue', async () => {
    const { exit, log, server, prisma } = setup({ closeError: new Error('boom') });

    await createShutdown({ server, prisma, exit, log })('SIGINT');

    expect(prisma.$disconnect).not.toHaveBeenCalled();
    expect(exit).toHaveBeenCalledWith(1);
  });

  it('sort avec 1 si la déconnexion échoue', async () => {
    const { exit, log, server, prisma } = setup({ disconnectError: new Error('db') });

    await createShutdown({ server, prisma, exit, log })('SIGTERM');

    expect(exit).toHaveBeenCalledWith(1);
  });

  it('force la sortie après le délai maximal si le serveur ne se ferme pas', async () => {
    jest.useFakeTimers();
    const { exit, log, server, prisma } = setup({ hang: true });

    void createShutdown({ server, prisma, exit, log, timeoutMs: 10_000 })('SIGTERM');
    await jest.advanceTimersByTimeAsync(10_000);

    expect(exit).toHaveBeenCalledWith(1);
    jest.useRealTimers();
  });
});
