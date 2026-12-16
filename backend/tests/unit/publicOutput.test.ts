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
  it('ne contient que le type de demande, jamais de donnée du visiteur', () => {
    expect(buildNotificationSubject('contact_form')).toBe('Nouvelle demande (contact_form)');
  });

  it('retire sauts de ligne et balises (injection d’en-tête ou de balisage)', () => {
    const subject = buildNotificationSubject('contact_form\r\nBcc: pirate@example.com<img src=x>');
    expect(subject).not.toMatch(/[\r\n<>]/);
  });
});
