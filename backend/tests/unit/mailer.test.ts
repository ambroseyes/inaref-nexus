import { buildSmtpOptions, sendInboundRequestNotification } from '@/notifications/mailer';

const BASE = { MAIL_HOST: 'smtp.example.com', MAIL_PORT: 587, MAIL_SECURE: false, MAIL_REQUIRE_TLS: true };

describe('sendInboundRequestNotification : lien du back-office', () => {
  test('pointe vers la route frontend /admin/demandes', async () => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    await sendInboundRequestNotification('equipe@inaref-test.com', { kind: 'contact', name: 'Awa' });

    const body = String(log.mock.calls[0][0]);
    expect(body).toContain('href="http://localhost:5173/admin/demandes"');
    expect(body).not.toContain('/admin/requests');
  });
});

describe('buildSmtpOptions', () => {
  test('STARTTLS obligatoire par défaut (port 587)', () => {
    const options = buildSmtpOptions(BASE);

    expect(options).toMatchObject({ host: 'smtp.example.com', port: 587, secure: false, requireTLS: true });
  });

  test('TLS implicite (port 465) : secure vrai, requireTLS inutile', () => {
    const options = buildSmtpOptions({ ...BASE, MAIL_PORT: 465, MAIL_SECURE: true });

    expect(options).toMatchObject({ secure: true, requireTLS: false });
  });

  test('requireTLS peut être désactivé explicitement (relais local)', () => {
    expect(buildSmtpOptions({ ...BASE, MAIL_REQUIRE_TLS: false }).requireTLS).toBe(false);
  });

  test('ignore un MAIL_USER vide (pas de connexion authentifiée)', () => {
    expect(buildSmtpOptions({ ...BASE, MAIL_USER: '' }).auth).toBeUndefined();
  });

  test("n'ajoute auth que si un utilisateur est fourni", () => {
    expect(buildSmtpOptions(BASE).auth).toBeUndefined();
    expect(buildSmtpOptions({ ...BASE, MAIL_USER: 'u', MAIL_PASSWORD: 'p' }).auth).toEqual({ user: 'u', pass: 'p' });
  });
});
