# Registre des statuts — INAREF Nexus 2.0

Statuts : `PASS` (preuve réelle) · `FAIL` · `BLOCKED` (prérequis externe ou technique) · `NOT_APPLICABLE` · `DEFERRED`. Décision de phase : `QUALIFIED` uniquement si toutes les exigences obligatoires sont PASS.

| Phase | Décision | Rapport | Date |
|---|---|---|---|
| 00 Audit | **QUALIFIED** avec 2 réserves acceptées par le propriétaire le 2026-12-16 (audit `effect` DEFERRED ; navigateur BLOCKED → Quality) | `phase-00.md` | 2026-12-16 |
| 01 à 09 | non commencées | — | — |

## Phase 00 — exigences

| Exigence | Statut | Preuve / remarque |
|---|---|---|
| Cartographie des routes et pages avec statut | PASS (relevé de lecture) | `phase-00.md` §2 ; HYPOTHÈSES marquées, non testées en navigateur |
| Matrice spécifications ↔ existant ↔ écart ↔ phase | PASS | §3 |
| Matrice des rôles et des données | PASS | §4, §5 |
| Registre des sources et inconnues | PASS | §9 |
| Inventaire WordPress et plan de migration partielle | PASS | §6 ; export WXR absent, demande à l'hébergeur rédigée |
| Plan de sauvegarde et de retour arrière | PASS (plan écrit) | `phase-00.md` §8bis ; aucun script n'existe (P2-12, traité en phase Secure) ; procédure non rejouée sur une vraie base |
| Backlog P0/P1/P2 avec critères testables | PASS | `phase-00.md` §7 : critère Given/When/Then pour chaque P0, P1 et P2 |
| Baseline : installation verrouillée frontend (`npm ci`) | PASS | exit 0 sous Node 20.20.0 |
| Baseline : lint, typecheck, build frontend | PASS | exit 0 pour les trois, sous Node 20.20.0 **et** Node 22.24.0 (version de la CI) |
| Baseline backend : `prisma generate`, `migrate deploy`, `tsc --noEmit`, lint, build | PASS | exit 0 ; MySQL 8.4.13 jetable, port 33306, base `inaref_nexus_test` |
| Baseline backend : Jest (`npm test`) | PASS | rejoué le 2026-12-16 sur MySQL 8.4.13 jetable : 36 suites, **242/242** sous Node 20 (58 s) et sous Node 22 (53 s) ; `tsc --noEmit`, lint et build : exit 0 sous Node 22. Les 5 échecs de la 1re passe sont expliqués (voir « Échecs préexistants ») |
| `npm audit --omit=dev` frontend (2026-12-16) | PASS | 0 vulnérabilité |
| `npm audit --omit=dev` backend (2026-12-16) | PARTIEL : `semver` PASS, `effect` DEFERRED | `semver` corrigé (`npm audit fix`, 7.8.5→7.8.6 et 6.3.1→6.3.2 dans `backend/package-lock.json` seulement ; tsc, lint, build et 242 tests verts après). Reste 3 « high » (`effect` 3.20.0, ReDoS `Schema.TemplateLiteral`, tiré par `prisma@7.10.1` → `@prisma/config`) : le correctif proposé **rétrograde** Prisma 7.10.1 en 6.12.0 (refusé) ; `@prisma/config@latest` épingle encore `effect` 3.20.0 ; le code de l'API n'importe pas `effect` (outillage Prisma uniquement) |
| Captures et parcours navigateur desktop/mobile, accessibilité, performance | BLOCKED | aucun navigateur piloté dans cette phase ; reprise : Playwright en phase Quality |
| Parcours boutons et lien formation → rendez-vous | PASS (lecture du code) | confirmation navigateur à faire |

## Échecs préexistants

Première passe (machine chargée, disque presque plein) : 5 échecs dans 3 suites, tous par dépassement du délai Jest de 5 s (aucune assertion fausse) : `tests/admin/roles.test.ts`, `tests/auth/meLogout.test.ts`, `tests/auth/passwordResetAtomic.test.ts`.

Rejeu le 2026-12-16 (disque libéré, base MySQL jetable recréée, migrations appliquées) : les 3 suites passent isolément (22 tests, 11,6 s), puis la suite complète passe 242/242 deux fois (Node 20 et Node 22). Classement : **environnement** (lenteur / disque plein), pas défaut du code. Aucun échec résiduel. Si le délai de 5 s est à nouveau dépassé sur une machine lente, relever `testTimeout` dans `backend/jest.config.js` (lot Quality).

## Réserves acceptées par le propriétaire (2026-12-16)

1. **`effect` (3 vulnérabilités « high », DEFERRED)** : non corrigeable sans rétrograder Prisma ; usage limité à l'outillage Prisma. À re-vérifier à chaque montée de Prisma (`npm audit --omit=dev`). Traitement : phase Secure ou Quality.
2. **Parcours navigateur, captures, accessibilité, performance (BLOCKED)** : aucun navigateur piloté ; reprise avec Playwright en phase Quality. Les statuts « PASS (lecture du code) » restent des relevés de lecture.

## Actions du propriétaire (hors code)

1. Faire pivoter les identifiants WordPress (P0-2) et demander l'export à l'hébergeur.
2. Valider droits et consentements : vidéos, logos de partenaires, photos.
3. Confirmer : coordonnées publiques des médecins, unités de soins, frais MINEFOP, 3e onglet Recherche.
4. Lancer la phase 01 uniquement après accord explicite (les deux réserves sont acceptées).
