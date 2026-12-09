export interface DatabasePoolConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  allowPublicKeyRetrieval: boolean;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new Error('DATABASE_URL : identifiants mal encodés (caractère « % » invalide)');
  }
}

/**
 * Convertit DATABASE_URL (mysql://utilisateur:motdepasse@hote:port/base) en configuration du driver.
 *
 * `?allowPublicKeyRetrieval=true` est à activer pour MySQL 8+ (authentification caching_sha2_password)
 * sur un réseau privé sans TLS (ex. conteneurs Docker) : après chaque redémarrage de MySQL, son cache
 * d'authentification est vide et le driver doit récupérer la clé RSA du serveur, sinon la connexion
 * échoue définitivement. Désactivé par défaut : sur un réseau non fiable, cette récupération permet
 * à un intermédiaire de substituer sa clé.
 */
export function parseDatabaseUrl(rawUrl: string): DatabasePoolConfig {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    // Message volontairement sans la valeur : l'URL contient le mot de passe.
    throw new Error('DATABASE_URL invalide : attendu mysql://utilisateur:motdepasse@hote:port/base');
  }
  if (url.protocol !== 'mysql:' && url.protocol !== 'mariadb:') {
    throw new Error(`DATABASE_URL : protocole « ${url.protocol} » non supporté (mysql: attendu)`);
  }
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: safeDecode(url.username),
    password: safeDecode(url.password),
    database: url.pathname.replace(/^\//, ''),
    allowPublicKeyRetrieval: url.searchParams.get('allowPublicKeyRetrieval') === 'true',
  };
}
