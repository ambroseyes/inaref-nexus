import type { Request, Response } from 'express';
import { toPublicUser } from '@/lib/serializers';
import { signToken } from '@/lib/jwt';
import { recordAudit } from '@/lib/audit';
import { clearAuthCookie, setAuthCookie } from '@/lib/cookies';
import * as mfa from './mfa.service';

export async function verifyHandler(req: Request, res: Response) {
  const { user, token } = await mfa.verifyLogin(req.body.challenge, { code: req.body.code, recoveryCode: req.body.recoveryCode });

  setAuthCookie(res, token);
  res.json({ user: toPublicUser(user) });
}

export async function setupHandler(req: Request, res: Response) {
  res.json(await mfa.startEnrollment(req.user!));
}

export async function enableHandler(req: Request, res: Response) {
  const { recoveryCodes, user } = await mfa.confirmEnrollment(req.user!, req.body.code);

  // MFA obligatoire : l'enrôlement réussi vaut second facteur validé, la session s'ouvre ici (et pas avant).
  if (res.locals.mfaEnrollment) {
    setAuthCookie(res, signToken({ sub: user.id, tokenVersion: user.tokenVersion }));
    await recordAudit({ userId: user.id, action: 'auth.login', entity: 'user', entityId: user.id, meta: { mfa: 'enrolled' } });

    return void res.json({ recoveryCodes, user: toPublicUser(user) });
  }

  res.json({ recoveryCodes });
}

export async function recoveryCodesHandler(req: Request, res: Response) {
  res.json({ recoveryCodes: await mfa.regenerateRecoveryCodes(req.user!, req.body.code) });
}

export async function disableHandler(req: Request, res: Response) {
  await mfa.disable(req.user!, req.body.password, { code: req.body.code, recoveryCode: req.body.recoveryCode });

  clearAuthCookie(res); // toutes les sessions sont révoquées : il faut se reconnecter
  res.status(204).send();
}
