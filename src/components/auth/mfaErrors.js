/**
 * Classe une erreur d'API de double authentification (voir apiClient.js : `status` + `errors` par champ).
 * Le texte affiché vient des traductions (`mfa.errors.*`), pas du message du serveur, pour respecter la langue choisie.
 *
 * @param {{ status?: number, errors?: Record<string, string[]>, message?: string }} error
 * @returns {{ kind: 'locked' | 'expired' | 'incorrect' | 'forbidden' | 'other', message: string }}
 */
export function classifyMfaError(error) {
  if (error?.status === 429) return { kind: 'locked', message: '' };
  if (error?.status === 403) return { kind: 'forbidden', message: '' };
  if (error?.errors?.challenge) return { kind: 'expired', message: '' };
  if (error?.errors?.code) return { kind: 'incorrect', message: '' };

  return { kind: 'other', message: error?.message || '' };
}

/** Texte traduit d'une erreur classée. `forbiddenKey` permet à chaque écran de préciser le cas 403. */
export function mfaErrorText(t, error, forbiddenKey = 'mfa.errors.generic') {
  const { kind, message } = classifyMfaError(error);
  if (kind === 'locked') return t('mfa.errors.locked');
  if (kind === 'expired') return t('mfa.errors.expired');
  if (kind === 'incorrect') return t('mfa.errors.incorrect');
  if (kind === 'forbidden') return t(forbiddenKey);

  return message || t('mfa.errors.generic');
}
