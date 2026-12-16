# INAREF Nexus 2.0 — Guide d'utilisation des prompts Claude Code

Ce pack contient 10 phases de modernisation et un fichier de règles communes. Il est fondé sur les trois archives fournies et les orientations de l'audit. Les prompts demandent de vérifier et implémenter ; ils ne constituent pas des preuves d'implémentation ni une validation de la production.

## Utilisation
1. Extraire ce pack dans le dépôt INAREF Nexus, par exemple sous `docs/modernization/prompts/`. Le dossier des sources historiques peut rester hors dépôt et ne doit pas contenir de secrets exposés à Claude ou Git. Fournir une version expurgée de la configuration WordPress et des documents autorisés, et indiquer les chemins réels.
2. Ouvrir Claude Code à la racine du dépôt. Lui demander de lire les règles communes et le prompt 00. Il doit conserver `AGENTS.md` et `CLAUDE.md` existants.
3. Vérifier son rapport et ses preuves. Lancer la phase suivante séparément, de préférence dans une nouvelle session avec le registre `docs/modernization/STATUS.md` et les rapports. Un lot bloqué ne doit pas être présenté comme qualifié. Traiter les prérequis indispensables avant de valider les parcours dépendants.
4. Ne pas donner à Claude de secrets de production dans les prompts. Configurer les secrets via le mécanisme sécurisé de l'environnement de test et les comptes sandbox. Ne jamais effectuer de mise en production automatique.

### Commande initiale à copier dans Claude Code

> Lis `AGENTS.md`, `CLAUDE.md`, `docs/modernization/prompts/00_REGLES_COMMUNES.md` et `docs/modernization/prompts/01_PHASE_00_AUDIT.md`. Applique ces consignes intégralement sur le dépôt existant. Exécute la phase 00 et uniquement celle-ci. Fournis les preuves des vérifications, le registre des statuts et le rapport de qualification. Ne modifie pas les fonctionnalités dans cette phase. Ne passe pas à la phase 01 sans mon accord. Ne simule aucun résultat.

### Commande réutilisable pour la suite

> Lis les règles communes dans `docs/modernization/prompts/00_REGLES_COMMUNES.md`, le registre `docs/modernization/STATUS.md`, les rapports nécessaires et le fichier de prompt de la phase que je t'indique. Exécute uniquement cette phase sur le code existant. Implémente, teste, corrige les régressions et documente jusqu'aux critères d'acceptation. Si un prérequis indispensable est absent, identifie le blocage et poursuis seulement les tâches indépendantes. Ne déclare pas la phase qualifiée sans preuves. Ne passe pas automatiquement à la suivante et ne déploie rien en production.

| Phase | Fichier | Résultat cible |
|---|---|---|
| 00 | `01_PHASE_00_AUDIT.md` | Audit et baseline |
| 01 | `02_PHASE_01_SECURE.md` | Sécurité et IAM |
| 02 | `03_PHASE_02_CORE.md` | Multisite et sous-domaines |
| 03 | `04_PHASE_03_CMS.md` | CMS complet |
| 04 | `05_PHASE_04_EXPERIENCE.md` | UI/UX et mobile |
| 05 | `06_PHASE_05_PORTALS.md` | Care, Training et Research |
| 06 | `07_PHASE_06_CONNECT.md` | WhatsApp et CRM omnicanal |
| 07 | `08_PHASE_07_SOCIAL.md` | Facebook, X et LinkedIn |
| 08 | `09_PHASE_08_INTELLIGENT.md` | Chatbot et copilote |
| 09 | `10_PHASE_09_QUALITY.md` | Qualification et release candidate |

## Points à obtenir ou valider
- Export SQL/WXR du WordPress historique : aucun export de base identifié dans l'archive reçue ; les fichiers WordPress seuls ne garantissent pas la restitution des contenus et inscriptions.
- Identifiants WordPress potentiellement exposés dans `wp-config.php` : rotation à organiser sans les transmettre dans les prompts.
- Validation des contenus institutionnels/médicaux, de la troisième rubrique recherche, des dates de formation, des logos et droits à l'image.
- Comptes, permissions, approbations et conditions Meta WhatsApp/Facebook, LinkedIn, X ; fournisseur IA et règles de traitement des données ; accès DNS/TLS et staging.
- Les domaines proposés, le choix de composants complémentaires (Redis, stockage objet, queues), les rôles détaillés et les cibles UX sont des orientations de conception à vérifier dans le dépôt et à valider avec INAREF. Paiements, LMS, dossiers médicaux et BI avancée ne font pas partie des exigences obligatoires de ce pack.
