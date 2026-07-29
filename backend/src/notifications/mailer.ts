import nodemailer from 'nodemailer';
import { env } from '@/config/env';

const transporter =
  env.MAIL_DRIVER === 'smtp'
    ? nodemailer.createTransport({
        host: env.MAIL_HOST,
        port: env.MAIL_PORT,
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
