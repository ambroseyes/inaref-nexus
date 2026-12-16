import { Router } from 'express';
import { requireAuth } from '@/middleware/requireAuth';
import {
  loginIpLimiter,
  loginLimiter,
  forgotPasswordIpLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
  mfaIpLimiter,
} from '@/middleware/rateLimiters';
import { validateBody } from '@/middleware/validate';
import { loginSchema, forgotPasswordSchema, resetPasswordSchema } from './auth.validation';
import { loginHandler, meHandler, logoutHandler, forgotPasswordHandler, resetPasswordHandler } from './auth.controller';

import * as mfaController from './mfa.controller';
import { disableMfaSchema, enableMfaSchema, recoveryCodesSchema, setupMfaSchema, verifyMfaSchema } from './mfa.validation';
import { requireSessionOrEnrollment } from '@/middleware/requireSessionOrEnrollment';

export const authRouter = Router();

authRouter.post('/login', loginIpLimiter, loginLimiter, validateBody(loginSchema), loginHandler);
authRouter.post(
  '/forgot-password',
  forgotPasswordIpLimiter,
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  forgotPasswordHandler,
);
authRouter.post(
  '/reset-password',
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  resetPasswordHandler,
);

authRouter.get('/me', requireAuth, meHandler);
authRouter.post('/logout', requireAuth, logoutHandler);

// Double authentification (TOTP). Défi de connexion → /verify ; enrôlement par session ou par défi d'enrôlement.
authRouter.post('/mfa/verify', mfaIpLimiter, validateBody(verifyMfaSchema), mfaController.verifyHandler);
authRouter.post('/mfa/setup', mfaIpLimiter, validateBody(setupMfaSchema), requireSessionOrEnrollment, mfaController.setupHandler);
authRouter.post('/mfa/enable', mfaIpLimiter, validateBody(enableMfaSchema), requireSessionOrEnrollment, mfaController.enableHandler);
authRouter.post('/mfa/disable', mfaIpLimiter, requireAuth, validateBody(disableMfaSchema), mfaController.disableHandler);
authRouter.post('/mfa/recovery-codes', mfaIpLimiter, requireAuth, validateBody(recoveryCodesSchema), mfaController.recoveryCodesHandler);
