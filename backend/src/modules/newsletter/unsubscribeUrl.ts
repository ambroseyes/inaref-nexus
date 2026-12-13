import { env } from '@/config/env';
import { signUnsubscribeToken } from './unsubscribeToken';

export const UNSUBSCRIBE_PAGE_PATH = '/newsletter/desinscription';

/** URL de la page publique de désinscription pour un abonné ; à insérer dans chaque envoi de newsletter. */
export function buildUnsubscribeUrl(subscriberId: string): string {
  const url = new URL(UNSUBSCRIBE_PAGE_PATH, env.FRONTEND_URL);
  url.searchParams.set('token', signUnsubscribeToken(subscriberId));

  return url.toString();
}
