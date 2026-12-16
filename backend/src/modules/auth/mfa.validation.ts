import { z } from 'zod';

const totpCode = z.string().trim().regex(/^\d{6}$/, 'Le code compte 6 chiffres.');
const recoveryCode = z.string().trim().min(8).max(40);
const challenge = z.string().min(20).max(2000);

/** Exactement un facteur : code TOTP ou code de récupération. */
const oneFactor = (v: { code?: string; recoveryCode?: string }) => Boolean(v.code) !== Boolean(v.recoveryCode);
const oneFactorMessage = { message: 'Fournissez un code ou un code de récupération.', path: ['code'] };

export const verifyMfaSchema = z.object({ challenge, code: totpCode.optional(), recoveryCode: recoveryCode.optional() }).refine(oneFactor, oneFactorMessage);
export const setupMfaSchema = z.object({ challenge: challenge.optional() });
export const enableMfaSchema = z.object({ challenge: challenge.optional(), code: totpCode });
export const disableMfaSchema = z
  .object({ password: z.string().min(1).max(200), code: totpCode.optional(), recoveryCode: recoveryCode.optional() })
  .refine(oneFactor, oneFactorMessage);
export const recoveryCodesSchema = z.object({ code: totpCode });
