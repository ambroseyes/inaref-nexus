import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/AppError';
import { recordAudit } from '@/lib/audit';
import { publicWriteLimiter } from '@/middleware/rateLimiters';
import { validateBody } from '@/middleware/validate';
import { verifyUnsubscribeToken } from './unsubscribeToken';

const unsubscribeSchema = z.object({ token: z.string().trim().min(1).max(200) });

// Même réponse que l'abonné existe, soit déjà désinscrit, soit inconnu : on ne révèle rien.
const UNSUBSCRIBE_ACK = { message: 'Votre désinscription est prise en compte.' };

async function unsubscribeHandler(req: Request, res: Response) {
  const { token } = req.body as z.infer<typeof unsubscribeSchema>;
  const subscriberId = verifyUnsubscribeToken(token);
  if (!subscriberId) throw new AppError(400, "Ce lien de désinscription n'est pas valide.");

  // Mise à jour conditionnelle : atomique et idempotente (la date d'origine est conservée au 2e appel).
  // Même transaction que la trace : si l'audit échoue, la désinscription est annulée et le lien reste utilisable
  // (sinon un second clic trouverait l'abonné déjà désinscrit et la trace serait définitivement perdue).
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.newsletterSubscriber.updateMany({
      where: { id: subscriberId, status: 'subscribed' },
      data: { status: 'unsubscribed', unsubscribedAt: new Date() },
    });
    if (count > 0) {
      await recordAudit({ userId: null, action: 'newsletter.unsubscribe', entity: 'newsletter', entityId: subscriberId, meta: { channel: 'public_link' } }, tx);
    }
  });

  res.status(200).json(UNSUBSCRIBE_ACK);
}

export const newsletterUnsubscribeRouter = Router();
newsletterUnsubscribeRouter.post('/', publicWriteLimiter, validateBody(unsubscribeSchema), unsubscribeHandler);
