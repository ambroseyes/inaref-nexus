# Prompt 07 — INAREF Social : administration Facebook, X et LinkedIn

Applique les règles communes et rapports précédents. Exécute uniquement Social. Crée un Social Hub intégré à l'administration, pas un tableau de bord statique. Réutilise les primitives de connecteurs, queues, médias, permissions et audit de Connect lorsque approprié ; une connexion de messagerie WhatsApp n'est pas une autorisation de publier sur Facebook.

## Vérification et intégration
- Vérifie les documentations officielles en vigueur de Meta Graph API pour Pages Facebook, LinkedIn Community Management API pour organisations, X API. Produis une matrice par provider : endpoints, permissions/scopes, niveaux d'accès, app review, quotas/coûts, formats, actions autorisées et restrictions. Ne promets pas de gérer toutes les fonctions natives. Ne scrappe pas les réseaux et n'utilise pas d'identifiants personnels ou d'automations non autorisés.
- OAuth/connexion de comptes ou pages selon mécanisme officiel : state anti-CSRF, PKCE lorsque applicable, redirect URIs exactes, gestion expiration/refresh/révocation, chiffrement des tokens, séparation compte/site/droits. Liste de pages/organisations réellement autorisées, état connecté/expiré/déconnecté/bloqué. Pas de token dans frontend, logs ou code. Déconnexion révoque quand possible et désactive les jobs.
- Modèles `SocialAccount`, `SocialPost`, `SocialPostVariant`, `SocialPublication`, `SocialMetric`, `EditorialCalendar`, `Approval` ou équivalents. Un post maître et une variante par réseau (texte, médias, lien, contraintes), identifiants distants, statut et erreurs. Stockage de métriques agrégées autorisées, pas de collecte excessive de profils.

## Fonctionnalités
- Composer texte, images, liens et vidéos selon capacités, prévisualisation par canal, brouillon, édition et duplication. Sélecteur de sites/comptes autorisés. Éditeur non technique, validation des longueurs, médias et permissions, messages clairs en cas de format non supporté.
- Calendrier éditorial jour/semaine/mois, planification et publication immédiate avec validation explicite, fuseau Africa/Douala, workflow auteur/validateur/publieur. Contenu médical/scientifique : validation spécialisée ; ne jamais publier de cas patient identifiable ou de témoignage sans autorisation appropriée. Aucun cross-post automatique non approuvé.
- Queue durable, outbox, idempotence, états par réseau (`DRAFT`, `PENDING_APPROVAL`, `SCHEDULED`, `PUBLISHING`, `PUBLISHED`, `FAILED`, `UNKNOWN`, etc.), retries bornés selon erreur, gestion des quotas, notification à l'opérateur et réconciliation des résultats inconnus avant relance. Un échec sur un réseau n'annule ni ne republie les autres.
- Commentaires/réponses, modération, messages privés et statistiques uniquement si l'API et les droits le permettent. Afficher clairement « non disponible » ou « autorisation nécessaire » et lien vers outil natif si approprié. Une boîte de réception sociale n'est pas garantie sur LinkedIn ou X ; ne simule pas sa disponibilité. Évite d'importer un commentaire médical sensible en données publiques internes non protégées.
- Depuis le CMS, transformer un article/formation/événement publié en brouillon de campagne multi-réseaux avec liens canoniques. Pas d'envoi sans validation. L'assistance IA rédactionnelle sera ajoutée dans Intelligent. Prévoir un historique des approbations, publications, erreurs, liens distants et statistiques réelles (pas de chiffres fictifs).

## Acceptation obligatoire
- Connecteur testable pour chaque réseau, matrice vérifiée et tests de contrat ; l'opérateur crée une campagne, adapte les variantes, demande validation, publie/planifie dans sandbox ou compte de test autorisé et consulte statuts. Aucun post réel public sans accord.
- Tests de token expiré/révoqué, mauvais scope, rejet provider, rate limit, doublon, job annulé, changement de compte et permissions. Échec partiel géré, aucun faux succès ni action interdite simulée en production.
- Calendrier et workflow accessibles sur mobile/desktop. Les contenus ne sont publiés que sur comptes autorisés, avec journalisation. Les features non supportées sont désactivées avec raison. Fournir procédure d'app review et état des trois activations ; les comptes/approbations absents sont BLOCKED en réel.

Implémente et qualifie les capacités vérifiables. Ne commence pas le lot IA.
