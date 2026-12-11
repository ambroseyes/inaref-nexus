import { Prisma } from '@prisma/client';
import { Router } from 'express';
import type { Request, Response } from 'express';
import { prisma } from '@/lib/prisma';
import { validateBody } from '@/middleware/validate';
import { publicWriteLimiter } from '@/middleware/rateLimiters';
import { normalizeEmail, notifyTeam, recordInbound, submitInbound } from './intake';
import { contactRequestSchema, newsletterSchema, type ContactRequestInput, type NewsletterInput } from './publicForms.validation';

const CONTACT_ACK = { message: 'Votre message a bien été envoyé.' };

async function contactRequestHandler(req: Request, res: Response) {
  const input = req.body as ContactRequestInput;
  // Robot : on répond comme si tout allait bien, sans rien enregistrer ni notifier.
  if (input.website) return void res.status(201).json(CONTACT_ACK);

  await submitInbound({
    kind: 'contact_form',
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    source: 'contact_form',
    category: input.subject || null,
    subject: input.subject || null,
    message: input.message,
  });

  res.status(201).json(CONTACT_ACK);
}

const NEWSLETTER_ACK = { message: 'Merci, votre inscription est prise en compte.' };

/** Inscrit l'adresse si elle est nouvelle. Renvoie true seulement quand un abonnement vient d'être créé. */
async function subscribeIfNew(email: string): Promise<boolean> {
  try {
    return await prisma.$transaction(async (tx) => {
      // Une adresse déjà connue (abonnée OU désinscrite) n'est jamais modifiée depuis le formulaire public :
      // se réabonner sans confirmation écraserait le choix de la personne ou d'un administrateur.
      if (await tx.newsletterSubscriber.findUnique({ where: { email } })) return false;

      const { contact } = await recordInbound(tx, { kind: 'newsletter', name: email, email, source: 'newsletter', subject: 'Inscription newsletter' });
      await tx.newsletterSubscriber.create({ data: { email, contactId: contact.id } });

      return true;
    });
  } catch (error) {
    // Deux inscriptions simultanées de la même adresse : la seconde heurte l'unicité, c'est un doublon normal.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return false;
    throw error;
  }
}

async function newsletterHandler(req: Request, res: Response) {
  const body = req.body as NewsletterInput;
  // Même réponse dans tous les cas (nouvelle, déjà inscrite, désinscrite, robot) : on ne révèle rien.
  if (body.website) return void res.status(200).json(NEWSLETTER_ACK);

  const email = normalizeEmail(body.email);
  if (await subscribeIfNew(email)) {
    await notifyTeam({ kind: 'newsletter', name: email, email, source: 'newsletter', subject: 'Inscription newsletter' });
  }

  res.status(200).json(NEWSLETTER_ACK);
}

export const contactRequestsRouter = Router();
contactRequestsRouter.post('/', publicWriteLimiter, validateBody(contactRequestSchema), contactRequestHandler);

export const newsletterRouter = Router();
newsletterRouter.post('/', publicWriteLimiter, validateBody(newsletterSchema), newsletterHandler);
