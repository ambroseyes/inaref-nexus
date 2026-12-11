import { useMutation } from "@tanstack/react-query";

/**
 * `useMutation` avec des types explicites : en JavaScript, TypeScript déduit sinon `void` pour les variables
 * passées à `mutate(...)` et pour les erreurs. Les erreurs d'API portent `message`, `status` et `errors` (par champ).
 *
 * @param {import("@tanstack/react-query").UseMutationOptions<any, any, any>} options
 */
export function useAdminMutation(options) {
  return useMutation(options);
}
