import { z } from 'zod';
import type { Role } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { recordAudit } from '@/lib/audit';
import { hashPassword } from '@/lib/password';
import { PASSWORD_MIN_LENGTH } from '@/modules/auth/auth.validation';

const emailSchema = z.string().trim().toLowerCase().pipe(z.string().email());
const passwordSchema = z.string().min(PASSWORD_MIN_LENGTH, `Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`);

/** E-mail nettoyé (espaces, casse) ou null s'il est invalide : à appeler AVANT toute requête en base. */
export function normalizeEmail(raw: string): string | null {
  const parsed = emailSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export type ProvisionOutcome =
  | { kind: 'created' }
  | { kind: 'promoted' }
  | { kind: 'already_admin' }
  | { kind: 'declined' }
  | { kind: 'invalid_password'; message: string };

export interface ProvisionInput {
  /** E-mail déjà normalisé par normalizeEmail. */
  email: string;
  name: string;
  /** Demandé seulement si le compte n'existe pas encore. */
  getPassword: () => Promise<string>;
  /** Demandé seulement si le compte existe déjà : la promotion doit être confirmée explicitement. */
  confirmPromotion: (existing: { email: string; role: Role; isActive: boolean }) => Promise<boolean>;
}

/**
 * Crée un compte administrateur, ou promeut un compte existant après confirmation.
 * Chaque opération est tracée dans l'audit (jamais de mot de passe dans la trace) et écrite
 * dans la même transaction que le compte.
 */
export async function provisionAdmin({ email, name, getPassword, confirmPromotion }: ProvisionInput): Promise<ProvisionOutcome> {
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Déjà administrateur et actif : rien à promouvoir, et on ne révoque pas ses sessions pour rien.
    if (existing.role === 'admin' && existing.isActive) return { kind: 'already_admin' };

    const confirmed = await confirmPromotion({ email: existing.email, role: existing.role, isActive: existing.isActive });
    if (!confirmed) return { kind: 'declined' };

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existing.id },
        // Réactive le compte et révoque ses sessions : le rôle change, les anciens jetons ne doivent plus valoir.
        data: { role: 'admin', isActive: true, tokenVersion: { increment: 1 } },
      });
      await recordAudit(
        {
          userId: null,
          action: 'admin.promoted_via_cli',
          entity: 'user',
          entityId: existing.id,
          meta: { previousRole: existing.role, wasActive: existing.isActive },
        },
        tx,
      );
    });
    return { kind: 'promoted' };
  }

  const password = await getPassword();
  const checked = passwordSchema.safeParse(password);
  if (!checked.success) {
    return { kind: 'invalid_password', message: checked.error.issues.map((issue) => issue.message).join(' ') };
  }

  const passwordHash = await hashPassword(checked.data);
  await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({ data: { name, email, password: passwordHash, role: 'admin' } });
    await recordAudit({ userId: null, action: 'admin.created_via_cli', entity: 'user', entityId: created.id }, tx);
  });
  return { kind: 'created' };
}
