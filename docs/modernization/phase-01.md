# Phase 01 — Secure (sécurité, IAM, confidentialité)

Branche : `modernization/phase-01-secure` (créée sur `40b9266`, fin de la phase 00). Travail par incréments vérifiés ; chaque incrément est un commit.

## Incréments

| # | Périmètre | Backlog | Statut | Preuve |
|---|---|---|---|---|
| 1 | `.gitignore` (dumps, archives, clés, `wp-config`), garde-fou CI `scripts/check-no-secret-files.sh`, `npm audit` critique en CI | P0-1 | PASS | `git check-ignore` : dump, zip, `wp-config.php`, `.pem`, `.env*` ignorés ; migration Prisma non ignorée ; `git add -A -n` n'indexe aucun `.sql`/`.zip` ; test négatif : faux dump indexé → exit 1 ; `npm audit --omit=dev --audit-level=critical` exit 0 (front et back) |

## À faire (ordre proposé)

2. Autorisations : appliquer `crm:own`, matrice de tests par rôle (P1-1), `GET /api/therapists` sans coordonnées privées (P1-3).
3. Sessions et CSRF : contrôle Origin sur les écritures, JWT retiré du corps du login et de l'en-tête Bearer pour l'admin (P1-4).
4. CRM : rattachement par courriel non vérifié (P2-4), réponse RDV publique opaque, minimisation des notifications (P1-2).
5. MFA TOTP du personnel, codes de récupération, verrouillage (P2-3).
6. Audit étendu et rétention (P2-5), pilote courriel `log` expurgé (P1-5), sauvegarde et restauration scriptées (P2-12).

## Actions externes (BLOCKED, hors code)

- **P0-2** : rotation des identifiants WordPress, FTP/cPanel, sels ; blocage de `xmlrpc.php`. Seul le propriétaire peut l'attester. Tant qu'elle n'est pas attestée, la phase ne peut pas être QUALIFIED.
