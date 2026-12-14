import { envSchema } from '@/config/envSchema';

const VALID_SECRET = 'a'.repeat(40);

const base = {
  NODE_ENV: 'test',
  FRONTEND_URL: 'https://www.inaref.com',
  DATABASE_URL: 'mysql://u:p@h/db',
  JWT_SECRET: VALID_SECRET,
};

const parse = (overrides: Record<string, string | undefined> = {}) => envSchema.safeParse({ ...base, ...overrides });

describe('envSchema', () => {
  test('accepte une configuration minimale valide', () => {
    expect(parse().success).toBe(true);
  });

  describe('FRONTEND_URL', () => {
    test('refuse une valeur qui n’est pas une URL', () => {
      expect(parse({ FRONTEND_URL: 'pas une url' }).success).toBe(false);
    });

    test('refuse un protocole autre que http(s)', () => {
      expect(parse({ FRONTEND_URL: 'ftp://inaref.com' }).success).toBe(false);
    });
  });

  describe('NOTIFY_EMAIL', () => {
    test('la chaîne vide signifie aucune alerte', () => {
      const result = parse({ NOTIFY_EMAIL: '' });

      expect(result.success).toBe(true);
      expect(result.data?.NOTIFY_EMAIL).toBeUndefined();
    });

    test('refuse une adresse invalide', () => {
      expect(parse({ NOTIFY_EMAIL: 'pas-un-email' }).success).toBe(false);
    });

    test('accepte une adresse valide', () => {
      expect(parse({ NOTIFY_EMAIL: 'equipe@inaref.com' }).data?.NOTIFY_EMAIL).toBe('equipe@inaref.com');
    });
  });

  describe('MAIL_USER / MAIL_PASSWORD', () => {
    test('refuse MAIL_USER sans MAIL_PASSWORD', () => {
      expect(parse({ MAIL_USER: 'smtp-user' }).success).toBe(false);
    });

    test('refuse MAIL_PASSWORD sans MAIL_USER', () => {
      expect(parse({ MAIL_PASSWORD: 'smtp-pass' }).success).toBe(false);
    });

    test('accepte les deux ensemble, ou aucun', () => {
      expect(parse({ MAIL_USER: 'smtp-user', MAIL_PASSWORD: 'smtp-pass' }).success).toBe(true);
      expect(parse().success).toBe(true);
    });
  });

  describe('JWT_SECRET', () => {
    test.each(['CHANGE_ME_' + 'x'.repeat(30), 'x'.repeat(30) + 'change_me'])('refuse la valeur d’exemple (%s)', (secret) => {
      expect(parse({ JWT_SECRET: secret }).success).toBe(false);
    });

    test('refuse un secret trop court', () => {
      expect(parse({ JWT_SECRET: 'court' }).success).toBe(false);
    });
  });
});
