#!/usr/bin/env bash
# Échoue si un fichier sensible (dump, archive, clé, .env, wp-config) est suivi par git.
# Les migrations Prisma (.sql) sont les seuls .sql autorisés.
set -euo pipefail

bad=$(git ls-files | grep -E '(\.(sql|sql\.gz|dump|bak|zip|tar|tgz|7z|rar|pem|key|p12|pfx)$|(^|/)\.env(\..*)?$|(^|/)wp-config.*\.php$|(^|/)id_rsa)' \
  | grep -v -E '^backend/prisma/migrations/.+/migration\.sql$' \
  | grep -v -E '(^|/)\.env\.example$' || true)

if [ -n "$bad" ]; then
  echo "Fichiers sensibles suivis par git (à retirer de l'index) :" >&2
  echo "$bad" >&2
  exit 1
fi
echo "OK : aucun fichier sensible suivi par git."
