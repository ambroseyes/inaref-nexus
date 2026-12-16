# Prompt 00 — INAREF Audit : qualification initiale

Tu interviens sur le dépôt existant INAREF Nexus. Applique intégralement les règles communes `00_REGLES_COMMUNES.md` (ou `docs/modernization/RULES.md`) et les consignes `AGENTS.md` / `CLAUDE.md`. Exécute uniquement cette phase. Les archives d'origine sont des références, non des sources de code à copier en masse.

## Objectif
Établir une baseline reproductible, exhaustive et honnête avant toute refonte. Ne change pas le produit dans cette phase, à l'exception d'ajustements isolés des scripts de qualification nécessaires et explicitement documentés. Ne corrige pas silencieusement une faille constatée : inscris-la P0 et traite-la dans Secure. Si des identifiants sont exposés, alerte sans les afficher ni les utiliser.

## Travail
- Cartographie : frontend, pages publiques et admin (dont alias dans `src/App.jsx`), layout, formulaires, FR/EN, sources de contenus, API, modèles Prisma, authentification, permissions, CRM, médias, SEO, tests et CI. Vérifie le code réel, pas seulement le README. Recense les chemins, appels backend, modèles, erreurs et dépendances. Identifie les fonctionnalités complètes, partielles, simulées, statiques ou absentes. Vérifie le comportement des boutons et le parcours formation qui renvoie vers le rendez-vous médical.
- Compare les spécifications du 2 décembre 2026 aux écrans et données : options RDV, spécialités/pathologies, unités de soins, modalités de prise en charge, trois catégories de formation, documents, recherche et innovation. Distingue contenu reçu, contenu effectivement intégré, contenu à confirmer et contenu absent. Inventorie les assets et leur droit de publication à valider. N'utilise pas de photos ou de témoignages de patients sans autorisation.
- Inventorie le WordPress historique sans le démarrer publiquement : plugins, thèmes, médias, exports, contenu récupérable, URLs et données à migrer. Vérifie la présence d'un export SQL/WXR. Si absent, produire la demande exacte de sauvegarde/export et un plan de migration partielle. Ne lis ni ne reproduis les valeurs sensibles de `wp-config.php` ; note seulement l'exposition possible et la rotation à faire.
- Établis les risques OWASP, confidentialité des formulaires, autorisations sur les objets CRM, session cookie, CORS/CSRF, gestion des secrets, dépendances, téléversements, sauvegardes et erreurs. Scans de dépendances avec résultats datés lorsque réalisables. Évalue la disponibilité des infrastructures de test, sans scanner un système de production.
- Exécute la baseline : installation verrouillée, lint, typecheck, builds, backend Jest sur MySQL isolé. Si possible, captures et parcours browser desktop/mobile, inventaire de débordements, accessibilité et performance ; sinon marque BLOCKED. Note chaque échec préexistant, sa reproduction et sa sévérité.
- Prépare l'architecture cible et les lots : Secure, Core, CMS, Experience, Portals, Connect, Social, Intelligent, Quality. Identifie dépendances, critères, risques, migrations et décisions d'architecture. Planifie les API externes en sandbox, l'obtention des droits et les coûts à confirmer sans souscrire à un service.

## Acceptation obligatoire
- Chaque route/page et module critique possède un statut justifié et un propriétaire fonctionnel cible.
- Matrice spécifications ↔ existant ↔ écart ↔ phase ; matrice des rôles et des données ; registre des sources et inconnues ; inventaire des tests et baseline avec commandes/résultats.
- Un plan de migration WordPress conditionné aux exports réels, un plan de sauvegarde et rollback, un backlog P0/P1/P2 avec critères testables.
- Rapport de baseline et registre des statuts enregistrés. Aucune fonctionnalité non testée ne reçoit PASS. Une baseline avec échecs peut être documentée, mais les échecs bloquants empêchent la qualification technique et doivent être résolus dans le lot approprié.

Commence maintenant par lire les fichiers ciblés et exécuter l'audit. Ne lance pas la refonte dans ce lot.
