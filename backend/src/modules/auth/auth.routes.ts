import { Router } from 'express';
import { requireAuth } from '@/middleware/requireAuth';
import {
  loginIpLimiter,
  loginLimiter,
  forgotPasswordIpLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
} from '@/middleware/rateLimiters';
import { validateBody } from '@/middleware/validate';
import { loginSchema, forgotPasswordSchema, resetPasswordSchema } from './auth.validation';
import { loginHandler, meHandler, logoutHandler, forgotPasswordHandler, resetPasswordHandler } from './auth.controller';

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
