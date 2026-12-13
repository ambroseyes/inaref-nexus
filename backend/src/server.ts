import { app } from '@/app';
import { env } from '@/config/env';
import { prisma } from '@/lib/prisma';
import { createShutdown } from '@/lib/shutdown';

const server = app.listen(env.PORT, () => {
  console.log(`API démarrée sur http://localhost:${env.PORT}`);
});

const shutdown = createShutdown({ server, prisma, exit: (code) => process.exit(code) });
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
