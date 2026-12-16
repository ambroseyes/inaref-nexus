# Phase 01 — Secure (sécurité, IAM, confidentialité)

Branche : `modernization/phase-01-secure` (créée sur `40b9266`, fin de la phase 00). Travail par incréments vérifiés ; chaque incrément est un commit.

## Incréments

| # | Périmètre | Backlog | Statut | Preuve |
|---|---|---|---|---|
| 1 | `.gitignore` (dumps, archives, clés, `wp-config`), garde-fou CI `scripts/check-no-secret-files.sh`, `npm audit` critique en CI | P0-1 | PASS | `git check-ignore` : dump, zip, `wp-config.php`, `.pem`, `.env*` ignorés ; migration Prisma non ignorée ; `git add -A -n` n'indexe aucun `.sql`/`.zip` ; test négatif : faux dump indexé → exit 1 ; `npm audit --omit=dev --audit-level=critical` exit 0 (front et back) |
| 2 | Périmètre `crm:own` (collaborateur : seulement ses contacts et ses demandes assignées, 404 hors périmètre, pas de réattribution, `ownerId` forcé à la création, doublons hors périmètre masqués, rendez-vous toujours interdits) ; coordonnées des médecins retirées des routes publiques (`/api/therapists`, `/:id`, `/api/services/:id/therapists[/available]`) | P1-1, P1-3 | PASS | `backend/tests/admin/crmScope.test.ts` : 18 tests, RED avant correctif (7 échecs) puis GREEN ; suite complète 37 suites / 260 tests ; `tsc --noEmit` et lint : exit 0 |

**Précisions sur P1-1.** La matrice des rôles prévoit volontairement `crm:read` (lecture globale) pour `viewer` et `sales_manager` : l'existant le teste déjà (`roles.test.ts`) et je ne l'ai pas modifié, pour ne pas restreindre des rôles sans décision du propriétaire. Le défaut réel était `crm:own` jamais appliqué : le `collaborator` recevait 403 partout. Il accède désormais à son périmètre seulement. À confirmer par le propriétaire : `viewer` doit-il voir toutes les fiches ?

**Précisions sur P1-3.** Les coordonnées restent en base et dans l'API admin (`/api/admin/therapists`) ; elles ne sont plus publiées tant que le propriétaire n'a pas confirmé leur publication (STATUS, actions du propriétaire n°3). Le frontend public ne les affiche pas (relevé de lecture `src/`).

## À faire (ordre proposé)

2. ~~Autorisations~~ fait (incrément 2). Reste : permissions granulaires par site/département et rôles métier (accueil, formation, recherche…).
3. Sessions et CSRF : contrôle Origin sur les écritures, JWT retiré du corps du login et de l'en-tête Bearer pour l'admin (P1-4).
4. CRM : rattachement par courriel non vérifié (P2-4), réponse RDV publique opaque, minimisation des notifications (P1-2).
5. MFA TOTP du personnel, codes de récupération, verrouillage (P2-3).
6. Audit étendu et rétention (P2-5), pilote courriel `log` expurgé (P1-5), sauvegarde et restauration scriptées (P2-12).

## Actions externes (BLOCKED, hors code)

- **P0-2** : rotation des identifiants WordPress, FTP/cPanel, sels ; blocage de `xmlrpc.php`. Seul le propriétaire peut l'attester. Tant qu'elle n'est pas attestée, la phase ne peut pas être QUALIFIED.
