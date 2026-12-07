import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from '@/config/env';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';
import { requireAuth } from '@/middleware/requireAuth';
import { requireAdmin } from '@/middleware/requireAdmin';
import { authRouter } from '@/modules/auth/auth.routes';
import { therapistsRouter } from '@/modules/therapists/therapists.routes';
import { adminTherapistsRouter } from '@/modules/therapists/therapists.admin.routes';
import { servicesRouter } from '@/modules/services/services.routes';
import { adminServicesRouter } from '@/modules/services/services.admin.routes';
import { appointmentsRouter } from '@/modules/appointments/appointments.routes';
import { articlesRouter } from '@/modules/articles/articles.routes';
import { adminAppointmentsRouter } from '@/modules/appointments/appointments.admin.routes';
import { adminArticlesRouter } from '@/modules/articles/articles.admin.routes';
export const app = express();

// Derrière un reverse proxy, req.ip doit venir de X-Forwarded-For (limites de débit par IP) : le nombre de
// proxys de confiance est explicite (TRUST_PROXY), jamais « true ».
if (env.TRUST_PROXY > 0) {
  app.set('trust proxy', env.TRUST_PROXY);
}

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL, // doit être explicite (pas '*') : requis avec credentials: true
    credentials: true, // autorise le navigateur à envoyer/recevoir le cookie httpOnly
  }),
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.get('/up', (_req, res) => res.json({ status: 'ok' }));
// Fichiers publics : pas de fichiers cachés, pas de listing, pas d'interprétation du type par le navigateur.
app.use('/storage', express.static('storage', { dotfiles: 'deny', index: false, redirect: false }));

app.use('/api/auth', authRouter);

app.use('/api/therapists', therapistsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/articles', articlesRouter);

// Toutes les routes /api/admin/* exigent d'être connecté ET admin — vérifié une seule fois
// ici plutôt que route par route, impossible à oublier sur une nouvelle route admin.
app.use('/api/admin/therapists', requireAuth, requireAdmin, adminTherapistsRouter);
app.use('/api/admin/services', requireAuth, requireAdmin, adminServicesRouter);
app.use('/api/admin/appointments', requireAuth, requireAdmin, adminAppointmentsRouter);
app.use('/api/admin/articles', requireAuth, requireAdmin, adminArticlesRouter);
app.use(notFoundHandler);
app.use(errorHandler);
