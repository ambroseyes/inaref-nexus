# Prompt 02 — INAREF Core : architecture multisite

Applique les règles communes et les rapports Audit/Secure. Exécute seulement Core. Le lot Secure doit être qualifié pour les parcours qui dépendent de ses contrôles.

## Objectif
Transformer l'existant en trois portails publics spécialisés, un back-office central et une API commune. Conserver React/Vite, Express/TypeScript et Prisma/MySQL ; préférer un monolithe modulaire et un frontend partagé, avec déploiements/configurations par site. Ne pas multiplier les bases ou les microservices sans nécessité démontrée.

## Implémentation
- Définir une configuration de sites avec identifiant stable `care`, `training`, `research`, langues, domaine, navigation, thème et paramètres propres. Domaines cibles proposés : `inaref.com`, `formations.inaref.com`, `research.inaref.com`, `admin.inaref.com`, `api.inaref.com`. Les rendre configurables pour local/staging/production et documenter DNS/TLS. N'effectue aucun changement DNS réel.
- Refactoriser `src/App.jsx`, layouts, API client, navigation, auth et référencement : identifier le site par configuration/host exact validé, routes séparées, liens inter-portails explicites, 404 cohérentes, route d'administration uniquement sur l'hôte prévu en production. Distinguer `/recherche` (recherche interne actuelle) de la recherche scientifique ; préserver les alias et URLs historiques via mapping et redirections 301 après activation.
- API : séparer lecture publique et administration, déterminer les scopes serveur depuis configuration/identifiants autorisés, filtrer par site, éviter les accès croisés, ne jamais faire confiance à un host ou `siteId` arbitraire. Schéma `Site` et affiliations pour les contenus partagés/locaux. Backfill des contenus existants sans duplication. Ne pas copier les données CRM dans le CMS.
- Auth admin : préférer un reverse proxy même origine `/api` sur l'hôte admin pour cookies host-only, CORS et CSRF simples ; API publique et clients autorisés selon besoin. Aucune session privilégiée partagée via `Domain=.inaref.com`. Si autre stratégie, justifier avec modèle de menace et tests. Vérifier les hôtes inconnus et le cache multi-site.
- Mutualiser composants, layout, i18n, types/contrats, lib SEO, design tokens et services communs. Préparer l'extension du CMS, sans réaliser son éditeur dans cette phase. Préserver les parcours actuels via compatibilité temporaire.
- Préparer reverse proxy, artefacts de build et staging isolé, variables d'environnement, healthchecks, sitemap et robots distincts, canonical par domaine, hreflang cohérent si variantes effectivement disponibles, stratégie SSR/prérendu basée sur un essai mesuré (pas de migration Next.js automatique). Documenter activation et rollback par site.

## Acceptation
- Les trois hôtes publics et l'hôte admin démarrent localement/staging, affichent chacun les routes attendues, et utilisent la même API conformément au contrat. L'hôte inconnu est rejeté ; aucune route privée admin ne devient publique.
- Un changement de configuration site ou contenu ne fuit pas vers un autre site. Les tests d'autorisation, CORS, CSRF et cookies passent pour tous les hôtes. Les liens historiques ont une cible valide et aucune boucle de redirection.
- Les services, thérapeutes, articles, demandes, RDV, newsletter, comptes et permissions existants restent fonctionnels, données préservées. Migrations/seed idempotents et essais de rollback documentés.
- Build/CI/E2E des trois portails et admin ; preuve de séparation par host et périmètre ; DNS et certificats de production non configurés = BLOCKED pour activation réelle, pas pour simulation locale explicitement identifiée.

Implémente Core, teste, corrige et documente. Ne commence pas CMS.
