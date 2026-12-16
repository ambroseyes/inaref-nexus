import nodemailer from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { env } from '@/config/env';
import { escapeHtml } from '@/lib/escapeHtml';

const MAIL_TIMEOUT_MS = 8_000;

export interface SmtpSettings {
  MAIL_HOST: string;
  MAIL_PORT: number;
  MAIL_USER?: string;
  MAIL_PASSWORD?: string;
  MAIL_SECURE: boolean;
  MAIL_REQUIRE_TLS: boolean;
}

/** Options nodemailer : TLS implicite (465) ou STARTTLS obligatoire, jamais de bascule silencieuse en clair. */
export function buildSmtpOptions(settings: SmtpSettings): SMTPTransport.Options {
  return {
    host: settings.MAIL_HOST,
    port: settings.MAIL_PORT,
    secure: settings.MAIL_SECURE,
    // requireTLS n'a de sens qu'en mode STARTTLS ; en TLS implicite la connexion est déjà chiffrée.
    requireTLS: !settings.MAIL_SECURE && settings.MAIL_REQUIRE_TLS,
    // Un serveur SMTP lent ne doit pas garder une requête publique ouverte : délais courts.
    connectionTimeout: MAIL_TIMEOUT_MS,
    greetingTimeout: MAIL_TIMEOUT_MS,
    socketTimeout: MAIL_TIMEOUT_MS,
    auth: settings.MAIL_USER ? { user: settings.MAIL_USER, pass: settings.MAIL_PASSWORD } : undefined,
  };
}

const transporter = env.MAIL_DRIVER === 'smtp' ? nodemailer.createTransport(buildSmtpOptions(env)) : null;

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
}

/** Objet du mail d'alerte : uniquement le type de demande (texte brut, sans donnée du visiteur). */
export function buildNotificationSubject(kind: string): string {
  return `Nouvelle demande (${kind})`.replace(/[\r\n<>]+/g, ' ');
}

/** Lien du back-office vers la liste des demandes (route frontend /admin/demandes). */
export function buildAdminRequestsUrl(): string {
  return `${env.FRONTEND_URL.replace(/\/$/, '')}/admin/demandes`;
}

/** Prévient l'équipe d'une demande reçue, sans aucune donnée du visiteur : le détail se lit dans le back-office. */
export async function sendInboundRequestNotification(to: string, notice: InboundRequestNotice): Promise<void> {
  const adminUrl = buildAdminRequestsUrl();

  await send(
    to,
    buildNotificationSubject(notice.kind),
    `<p>Une nouvelle demande de type « ${escapeHtml(notice.kind)} » vient d'être reçue.</p>
     <p><a href="${adminUrl}">Ouvrir dans le back-office</a> (connexion requise).</p>`,
  );
}
