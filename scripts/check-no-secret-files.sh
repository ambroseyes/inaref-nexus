#!/usr/bin/env bash
# Échoue si un fichier sensible (dump, archive, clé, .env, wp-config) est suivi par git.
# Les migrations Prisma (.sql) sont les seuls .sql autorisés.
set -euo pipefail

# Étape séparée : une erreur de git (hors dépôt, index corrompu) doit faire échouer le contrôle,
# jamais le laisser passer (échec fermé).
if ! tracked=$(git ls-files); then
  echo "Impossible de lister les fichiers suivis (git ls-files a échoué)." >&2
  exit 2
fi

# grep renvoie 1 quand rien ne correspond : c'est le cas normal, donc toléré ici seulement.
bad=$(printf '%s\n' "$tracked" \
  | { grep -E '(\.(sql|sql\.gz|dump|bak|zip|tar|tgz|7z|rar|pem|key|p12|pfx)$|(^|/)\.env(\..*)?$|(^|/)wp-config.*\.php$|(^|/)id_rsa)' || true; } \
  | { grep -v -E '^backend/prisma/migrations/.+/migration\.sql$' || true; } \
  | { grep -v -E '(^|/)\.env\.example$' || true; })

if [ -n "$bad" ]; then
  echo "Fichiers sensibles suivis par git (à retirer de l'index) :" >&2
  echo "$bad" >&2
  exit 1
fi
echo "OK : aucun fichier sensible suivi par git."
