import nodemailer from 'nodemailer';
import { env } from '@/config/env';
import { escapeHtml } from '@/lib/escapeHtml';

const MAIL_TIMEOUT_MS = 8_000;

const transporter =
  env.MAIL_DRIVER === 'smtp'
    ? nodemailer.createTransport({
        host: env.MAIL_HOST,
        port: env.MAIL_PORT,
        // Un serveur SMTP lent ne doit pas garder une requête publique ouverte : délais courts.
        connectionTimeout: MAIL_TIMEOUT_MS,
        greetingTimeout: MAIL_TIMEOUT_MS,
        socketTimeout: MAIL_TIMEOUT_MS,
        auth: env.MAIL_USER ? { user: env.MAIL_USER, pass: env.MAIL_PASSWORD } : undefined,
      })
    : null;

async function send(to: string, subject: string, html: string): Promise<void> {
  if (!transporter) {
    // MAIL_DRIVER=log (défaut dev) : évite de dépendre d'un serveur SMTP en local.
    console.log(`[mail:log] to=${to} subject="${subject}"\n${html}`);
    return;
  }

  await transporter.sendMail({ from: env.MAIL_FROM, to, subject, html });
}

export async function sendResetPasswordEmail(to: string, token: string): Promise<void> {
  const url = `${env.FRONTEND_URL.replace(/\/$/, '')}/reset-password?token=${token}`;

  await send(
    to,
    'Réinitialisation de votre mot de passe',
    `<p>Vous recevez cet email car une réinitialisation de mot de passe a été demandée pour votre compte.</p>
     <p><a href="${url}">Réinitialiser le mot de passe</a></p>
     <p>Ce lien expire dans 30 minutes.</p>
     <p>Si vous n'êtes pas à l'origine de cette demande, aucune action n'est requise.</p>`,
  );
}

export interface InboundRequestNotice {
  kind: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message?: string | null;
}

/** Objet du mail d'alerte : texte brut, sans saut de ligne (injection d'en-tête) ni balise issue du visiteur. */
export function buildNotificationSubject(kind: string, visitorName: string): string {
  return `Nouvelle demande (${kind}) — ${visitorName}`.replace(/[\r\n]+/g, ' ').replace(/[<>]/g, '');
}

/** Prévient l'équipe d'une demande reçue. Tout le contenu visiteur est échappé. */
export async function sendInboundRequestNotification(to: string, notice: InboundRequestNotice): Promise<void> {
  const line = (label: string, value?: string | null) => (value ? `<p><strong>${label} :</strong> ${escapeHtml(value)}</p>` : '');
  const adminUrl = `${env.FRONTEND_URL.replace(/\/$/, '')}/admin/requests`;

  await send(
    to,
    buildNotificationSubject(notice.kind, notice.name),
    `${line('Nom', notice.name)}${line('Email', notice.email)}${line('Téléphone', notice.phone)}${line('Objet', notice.subject)}${line('Message', notice.message)}
     <p><a href="${adminUrl}">Ouvrir dans le back-office</a></p>`,
  );
}
