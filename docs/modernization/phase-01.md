# Phase 01 — Secure (sécurité, IAM, confidentialité)

Branche : `modernization/phase-01-secure` (créée sur `40b9266`, fin de la phase 00). Travail par incréments vérifiés ; chaque incrément est un commit.

## Incréments

| # | Périmètre | Backlog | Statut | Preuve |
|---|---|---|---|---|
| 1 | `.gitignore` (dumps, archives, clés, `wp-config`), garde-fou CI `scripts/check-no-secret-files.sh`, `npm audit` critique en CI | P0-1 | PASS | `git check-ignore` : dump, zip, `wp-config.php`, `.pem`, `.env*` ignorés ; migration Prisma non ignorée ; `git add -A -n` n'indexe aucun `.sql`/`.zip` ; test négatif : faux dump indexé → exit 1 ; `npm audit --omit=dev --audit-level=critical` exit 0 (front et back) |
| 2 | Périmètre `crm:own` (collaborateur : seulement ses contacts et ses demandes assignées, 404 hors périmètre, pas de réattribution, `ownerId` forcé à la création, doublons hors périmètre masqués, rendez-vous toujours interdits) ; coordonnées des médecins retirées des routes publiques (`/api/therapists`, `/:id`, `/api/services/:id/therapists[/available]`) | P1-1, P1-3 | PASS | `backend/tests/admin/crmScope.test.ts` : 18 tests, RED avant correctif (7 échecs) puis GREEN ; suite complète 37 suites / 260 tests ; `tsc --noEmit` et lint : exit 0 |

| 3 | CSRF : `originGuard` sur toutes les écritures `/api` (Origin, sinon Referer, sinon Sec-Fetch-Site ; origine exacte du frontend) ; jeton retiré du corps de `POST /api/auth/login` ; en-tête `Authorization: Bearer` n'est plus accepté (cookie HttpOnly seul) ; collection Postman adaptée | P1-4 | PASS | `backend/tests/security/csrf.test.ts` : 11 tests, RED avant (8 échecs) puis GREEN ; 6 tests existants migrés de Bearer vers cookie ; suite complète 38 suites / 271 tests ; `tsc` et lint : exit 0 |

| 4 | CRM public : plus de rattachement automatique par courriel/téléphone non vérifié (fiche neuve à chaque envoi, doublons signalés au personnel qui rapproche à la main via `PATCH /api/admin/requests/:id`, audité) ; `POST /api/appointments` ne renvoie plus que `{ reference, status: "received" }` (robots : même forme) ; courriel de notification limité au type de demande (ni nom, ni courriel, ni téléphone, ni message, ni motif) | P2-4, P1-2 (partiel : notification) | PASS | `backend/tests/crm/intakePrivacy.test.ts` : 9 tests, RED avant (9 échecs) puis GREEN ; 4 anciens tests mis à jour (réutilisation de fiche, sujet avec nom, `res.body.id`) ; suite complète 39 suites / 278 tests ; frontend lint/typecheck/build : exit 0 |

| 5 | MFA TOTP du personnel (backend) : enrôlement (`/api/auth/mfa/setup`, `/enable`), connexion en deux étapes par défi de 5 min signé avec une clé distincte (jamais une session), anti-rejeu par pas TOTP, verrouillage 15 min après 5 échecs, 10 codes de récupération à usage unique (HMAC), désactivation avec mot de passe + facteur, régénération des codes, réinitialisation par un administrateur (`POST /api/admin/users/:id/mfa/reset`, sessions révoquées, auditée), MFA obligatoire optionnelle (`MFA_REQUIRED_FOR_STAFF`) avec enrôlement par défi, secret chiffré AES-256-GCM (`MFA_ENCRYPTION_KEY`, obligatoire en production). Migration additive `20261216134130_add_staff_mfa`. Dépendance ajoutée : `otpauth@9.6.0` (RFC 6238, une dépendance) | IAM | PARTIEL | `backend/tests/auth/mfa.test.ts` + `tests/unit/mfaCrypto.test.ts` : 29 tests ; suite complète 41 suites / 308 tests ; `tsc` et lint : exit 0 ; migration appliquée sur MySQL 8.4 jetable. **Reste** : écran de connexion à 2 étapes et page d'enrôlement (QR) dans le frontend ; retour arrière de la migration à rejouer sur base jetable (SQL : `DROP TABLE mfa_recovery_codes` puis `ALTER TABLE users DROP COLUMN` des 5 colonnes `mfa_*`) ; `MFA_REQUIRED_FOR_STAFF` doit rester à `false` tant que l'écran n'existe pas |

**Limites de l'incrément 5.** Sans l'écran frontend, un compte qui active la MFA par l'API ne peut plus se connecter par l'interface (le formulaire attend une session). Aucun compte n'est enrôlé à ce jour. Les tests de rejeu se fient à l'horloge (risque de flakiness si un pas de 30 s est franchi pendant le test). Pas de WebAuthn (TOTP seulement).

**Limites de l'incrément 4.** P1-2 n'est que partiellement traité : le courriel est minimisé, mais `notes` et `message` restent stockés en clair en base, sans base légale, durée de conservation ni chiffrement applicatif (incrément « audit et vie privée »). Les doublons de fiches s'accumulent tant qu'aucun outil de fusion n'existe : le personnel les voit (`duplicates` sur la fiche) et peut rattacher une demande à une fiche, mais il n'y a pas de fusion de fiches. Les anciennes fiches déjà fusionnées par l'ancien comportement ne sont pas défaites. Un mail d'alerte par demande reste envoyé à `NOTIFY_EMAIL` : le volume n'est pas limité en cas d'attaque par formulaire (limiteur par IP seulement).

**Limites de l'incrément 3.** Un client hors navigateur qui n'envoie ni Origin, ni Referer, ni Sec-Fetch-Site passe le contrôle (curl, scripts) : il n'est pas un vecteur CSRF, et `SameSite=Lax` reste actif en défense en profondeur. Une seule origine est autorisée (`FRONTEND_URL`) ; une liste multi-origines viendra avec le multisite (phase 02). `Secure` du cookie en production : déjà en place (`cookies.ts`), non rejoué en test (l'environnement de test n'est pas `production`). HSTS et CSP : non traités ici (BLOCKED tant que les sous-domaines ne sont pas qualifiés).

**Précisions sur P1-1.** La matrice des rôles prévoit volontairement `crm:read` (lecture globale) pour `viewer` et `sales_manager` : l'existant le teste déjà (`roles.test.ts`) et je ne l'ai pas modifié, pour ne pas restreindre des rôles sans décision du propriétaire. Le défaut réel était `crm:own` jamais appliqué : le `collaborator` recevait 403 partout. Il accède désormais à son périmètre seulement. À confirmer par le propriétaire : `viewer` doit-il voir toutes les fiches ?

**Précisions sur P1-3.** Les coordonnées restent en base et dans l'API admin (`/api/admin/therapists`) ; elles ne sont plus publiées tant que le propriétaire n'a pas confirmé leur publication (STATUS, actions du propriétaire n°3). Le frontend public ne les affiche pas (relevé de lecture `src/`).

## À faire (ordre proposé)

2. ~~Autorisations~~ fait (incrément 2). Reste : permissions granulaires par site/département et rôles métier (accueil, formation, recherche…).
3. ~~Sessions et CSRF~~ fait (incrément 3). Reste : expiration idle/absolue, révocation d'une session précise (aujourd'hui `tokenVersion` révoque toutes les sessions).
4. ~~CRM public~~ fait (incrément 4). Reste : chiffrement/rétention de `notes` et `message` (P1-2).
5. ~~MFA TOTP~~ backend fait (incrément 5) ; reste l'écran frontend.
6. Audit étendu et rétention (P2-5), pilote courriel `log` expurgé (P1-5), sauvegarde et restauration scriptées (P2-12).

## Actions externes (BLOCKED, hors code)

- **P0-2** : rotation des identifiants WordPress, FTP/cPanel, sels ; blocage de `xmlrpc.php`. Seul le propriétaire peut l'attester. Tant qu'elle n'est pas attestée, la phase ne peut pas être QUALIFIED.
