import { parseDatabaseUrl } from '@/lib/databaseUrl';

describe('parseDatabaseUrl', () => {
  test('extrait hôte, port, identifiants et base', () => {
    const config = parseDatabaseUrl('mysql://inaref:secret@inaref-db:3307/inaref_nexus');

    expect(config).toMatchObject({ host: 'inaref-db', port: 3307, user: 'inaref', password: 'secret', database: 'inaref_nexus' });
  });

  test('utilise le port 3306 quand il est absent', () => {
    expect(parseDatabaseUrl('mysql://root@127.0.0.1/ma_base').port).toBe(3306);
  });

  test('décode les identifiants encodés en pourcentage', () => {
    const config = parseDatabaseUrl('mysql://u%40x:p%23ss%2Fword@h/db');

    expect(config.user).toBe('u@x');
    expect(config.password).toBe('p#ss/word');
  });

  test('refuse la récupération de la clé publique RSA par défaut', () => {
    expect(parseDatabaseUrl('mysql://u:p@h/db').allowPublicKeyRetrieval).toBe(false);
  });

  test('active la récupération de la clé publique RSA si demandé dans l\'URL', () => {
    const config = parseDatabaseUrl('mysql://u:p@h/db?allowPublicKeyRetrieval=true');

    expect(config.allowPublicKeyRetrieval).toBe(true);
  });

  test('ignore toute autre valeur que « true » pour cette option', () => {
    expect(parseDatabaseUrl('mysql://u:p@h/db?allowPublicKeyRetrieval=1').allowPublicKeyRetrieval).toBe(false);
  });

  test('rejette une URL invalide sans divulguer sa valeur', () => {
    expect(() => parseDatabaseUrl('pas une url avec secret123')).toThrow('DATABASE_URL invalide');
    expect(() => parseDatabaseUrl('pas une url avec secret123')).not.toThrow(/secret123/);
  });

  test('rejette un protocole non MySQL', () => {
    expect(() => parseDatabaseUrl('postgres://u:p@h/db')).toThrow(/protocole/);
  });

  test('rejette des identifiants mal encodés', () => {
    expect(() => parseDatabaseUrl('mysql://u:p%zz@h/db')).toThrow(/mal encodés/);
  });
});
