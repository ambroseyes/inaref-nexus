/**
 * Détecte un démarrage depuis le code compilé (dist/*.js) sans NODE_ENV explicite.
 * Le défaut « development » désactiverait alors le cookie Secure, accepterait le pilote d'e-mail `log`
 * (liens de réinitialisation écrits dans les journaux) et pourrait exposer des détails d'erreur.
 * Retourne un message d'erreur, ou null si la configuration est acceptable.
 */
export function explicitNodeEnvProblem(rawNodeEnv: string | undefined, entryFile: string): string | null {
  const isCompiled = entryFile.endsWith('.js');
  const isMissing = rawNodeEnv === undefined || rawNodeEnv.trim() === '';

  if (!isCompiled || !isMissing) return null;

  return (
    "NODE_ENV n'est pas défini alors que l'application tourne depuis le code compilé (dist/). " +
    "Définissez NODE_ENV=production (ou utilisez `npm start`, qui le fixe) avant de démarrer."
  );
}
