/**
 * Le seed supprime les services et thérapeutes existants : refusé en production, sauf
 * ALLOW_PRODUCTION_SEED=1 explicite. Retourne un message d'erreur, ou null si l'exécution est permise.
 */
export function seedRefusal(nodeEnv: string | undefined, allowProductionSeed: string | undefined): string | null {
  if (nodeEnv !== 'production' || allowProductionSeed === '1') return null;

  return (
    'Seed refusé en production : il supprime les services et les thérapeutes existants. ' +
    'Si c\'est vraiment voulu (base vide ou sauvegardée), relancez avec ALLOW_PRODUCTION_SEED=1.'
  );
}
