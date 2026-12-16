import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from '@/config/env';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';
import { requireAuth } from '@/middleware/requireAuth';
import { originGuard } from '@/middleware/originGuard';
import { requireAccess, requirePermission } from '@/middleware/requirePermission';
import { adminUsersRouter } from '@/modules/users/users.admin.routes';
import { adminAuditRouter } from '@/modules/audit/audit.admin.routes';
import { adminContactsRouter } from '@/modules/contacts/contacts.admin.routes';
import { adminRequestsRouter } from '@/modules/requests/requests.admin.routes';
import { adminNewsletterRouter } from '@/modules/newsletter/newsletter.admin.routes';
import { adminDashboardRouter } from '@/modules/dashboard/dashboard.admin.routes';
import { contactRequestsRouter, newsletterRouter } from '@/modules/crm/publicForms.routes';
import { newsletterUnsubscribeRouter } from '@/modules/newsletter/newsletter.unsubscribe.routes';
import { authRouter } from '@/modules/auth/auth.routes';
import { therapistsRouter } from '@/modules/therapists/therapists.routes';
import { adminTherapistsRouter } from '@/modules/therapists/therapists.admin.routes';
import { servicesRouter } from '@/modules/services/services.routes';
import { adminServicesRouter } from '@/modules/services/services.admin.routes';
import { appointmentsRouter } from '@/modules/appointments/appointments.routes';
import { articlesRouter } from '@/modules/articles/articles.routes';
import { adminAppointmentsRouter } from '@/modules/appointments/appointments.admin.routes';
import { adminArticlesRouter } from '@/modules/articles/articles.admin.routes';
import { searchRouter } from '@/modules/search/search.routes';
import { isDatabaseHealthy } from '@/lib/health';
import { healthLimiter } from '@/middleware/healthLimiter';

export const app = express();

// Derrière un reverse proxy, req.ip doit venir de X-Forwarded-For (limites de débit par IP) : le nombre de
// proxys de confiance est explicite (TRUST_PROXY), jamais « true ».
if (env.TRUST_PROXY > 0) {
  app.set('trust proxy', env.TRUST_PROXY);
}

app.use(helmet());
app.use(
  cors({
    origin: new URL(env.FRONTEND_URL).origin, // origine seule (sans chemin ni « / » final) ; doit être explicite (pas '*') : requis avec credentials: true
    credentials: true, // autorise le navigateur à envoyer/recevoir le cookie httpOnly
  }),
);
// Défense CSRF : toute écriture sous /api doit provenir de l'origine du frontend (voir middleware/originGuard).
app.use('/api', originGuard);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Santé : vérifie que la base répond (SELECT 1, délai court). Aucun détail d'erreur n'est renvoyé.
// Public : limité en débit par IP, résultat mis en cache quelques secondes (voir lib/health).
app.get('/up', healthLimiter, async (_req, res) => {
  if (await isDatabaseHealthy()) {
    res.json({ status: 'ok' });
  } else {
    res.status(503).json({ status: 'unavailable' });
  }
});
// Fichiers publics : pas de fichiers cachés, pas de listing, pas d'interprétation du type par le navigateur.
app.use('/storage', express.static('storage', { dotfiles: 'deny', index: false, redirect: false }));

app.use('/api/auth', authRouter);

app.use('/api/therapists', therapistsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/articles', articlesRouter);
app.use('/api/search', searchRouter);
app.use('/api/contact-requests', contactRequestsRouter);
app.use('/api/newsletter/unsubscribe', newsletterUnsubscribeRouter);
app.use('/api/newsletter', newsletterRouter);

// Toutes les routes /api/admin/* exigent d'être connecté ET d'avoir la permission du module — vérifié une seule fois
// ici plutôt que route par route, impossible à oublier sur une nouvelle route admin.
app.use('/api/admin/therapists', requireAuth, requireAccess({ read: 'content:read', write: 'content:write' }), adminTherapistsRouter);
app.use('/api/admin/services', requireAuth, requireAccess({ read: 'content:read', write: 'content:write' }), adminServicesRouter);
app.use('/api/admin/appointments', requireAuth, requireAccess({ read: 'crm:read', write: 'crm:write' }), adminAppointmentsRouter);
app.use('/api/admin/articles', requireAuth, requireAccess({ read: 'content:read', write: 'content:write' }), adminArticlesRouter);
app.use('/api/admin/users', requireAuth, requirePermission('users:manage'), adminUsersRouter);
app.use('/api/admin/audit-logs', requireAuth, requirePermission('audit:read'), adminAuditRouter);
app.use('/api/admin/contacts', requireAuth, requireAccess({ read: ['crm:read', 'crm:own'], write: ['crm:write', 'crm:own'] }), adminContactsRouter);
app.use('/api/admin/requests', requireAuth, requireAccess({ read: ['crm:read', 'crm:own'], write: ['crm:write', 'crm:own'] }), adminRequestsRouter);
app.use('/api/admin/newsletter', requireAuth, requirePermission('newsletter:manage'), adminNewsletterRouter);
app.use('/api/admin/dashboard', requireAuth, requirePermission('content:read'), adminDashboardRouter);
app.use(notFoundHandler);
app.use(errorHandler);
