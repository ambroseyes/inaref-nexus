import type { User } from '@prisma/client';
import { toPublicUser } from '@/lib/serializers';
import { buildNotificationSubject } from '@/notifications/mailer';

const dbUser = {
  id: 'u1',
  name: 'Admin',
  email: 'admin@example.com',
  role: 'admin',
  isActive: true,
  password: '$2b$12$hashhashhashhashhashhashhashhashhashhashhashhashhash',
  passwordResetTokenHash: 'resethash',
  passwordResetExpiresAt: new Date(),
  tokenVersion: 7,
  createdAt: new Date(),
  updatedAt: new Date(),
} as unknown as User;

describe('toPublicUser', () => {
  it('keeps the fields the client needs', () => {
    const output = toPublicUser(dbUser);
    expect(output).toMatchObject({ id: 'u1', name: 'Admin', email: 'admin@example.com', role: 'admin', isActive: true });
  });

  it.each(['password', 'passwordResetTokenHash', 'passwordResetExpiresAt', 'tokenVersion'])(
    'never exposes %s',
    (field) => {
      expect(toPublicUser(dbUser)).not.toHaveProperty(field);
    },
  );

  it('does not mutate the source object', () => {
    toPublicUser(dbUser);
    expect(dbUser).toHaveProperty('tokenVersion', 7);
  });
});

describe('buildNotificationSubject', () => {
  it('builds a readable subject from the kind and the visitor name', () => {
    expect(buildNotificationSubject('contact_form', 'Awa Mbarga')).toBe('Nouvelle demande (contact_form) — Awa Mbarga');
  });

  it('removes line breaks so a visitor cannot inject headers', () => {
    const subject = buildNotificationSubject('contact_form', 'Awa\r\nBcc: pirate@example.com');
    expect(subject).not.toMatch(/[\r\n]/);
  });

  it('still produces a valid subject when the visitor name is empty', () => {
    expect(buildNotificationSubject('newsletter', '')).toBe('Nouvelle demande (newsletter) — ');
  });

  it('neutralises HTML markup supplied by the visitor', () => {
    const subject = buildNotificationSubject('contact_form', '<img src=x onerror=alert(1)>Pirate');
    expect(subject).not.toMatch(/[<>]/);
    expect(subject).toContain('Pirate');
  });
});
