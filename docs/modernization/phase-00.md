# Phase 00 — Audit et baseline INAREF Nexus

Branche : `modernization/phase-00-audit` (créée sur `f34cf25`, pointe de `origin/main`).
La branche `modernization/inaref-nexus-2` existe déjà au même commit mais est liée à un worktree disparu : non modifiée.
Provenance : relevés de lecture seule par trois sous-agents (frontend, backend/sécurité, sources historiques). Les numéros fichier:ligne sont ceux qu'ils ont rapportés ; les points marqués HYPOTHÈSE ou INCONNU ne sont pas prouvés. Aucun code produit n'a été modifié dans cette phase ; seul changement hors documentation : `backend/package-lock.json` (`npm audit fix`, `semver` uniquement, 2026-12-16), vérifié par tsc, lint, build et 242 tests.

## 1. Baseline exécutable

Voir `STATUS.md` (section Baseline). Environnement : Node 20.20.0 et Node 22.24.0 (version de la CI, écart levé le 2026-12-16), MySQL 8.4.13 jetable sur le port 33306, base `inaref_nexus_test`. Aucune base réelle n'est utilisée. `backend/.env.test` (ignoré par git) pointe sur cette base jetable avec un secret JWT factice.

## 2. Cartographie frontend

| Zone | Statut | Preuve |
|---|---|---|
| Services, ServiceDetail, Doctors, DoctorProfile, Articles, ArticleDetail, SearchResults | COMPLET | appels `api.js:11-15, 54` |
| Appointment, Contact, Newsletter, Désinscription | COMPLET | POST `/api/appointments`, `/api/contact-requests`, `/api/newsletter*` |
| Auth admin (login, mot de passe oublié, réinitialisation) | COMPLET | `authApi.js:3-7` |
| 8 pages admin (tableau de bord, articles, médecins, demandes, rendez-vous, contacts, newsletter, équipe) | COMPLET | `api.js:23-90`, gardes `App.jsx:140-157` |
| Home | PARTIEL | contenu surtout issu des locales ; API à vérifier |
| TrainingCenter | STATIQUE | `src/data/*.js` + PDF, aucun appel API |
| ResearchInnovation | PARTIEL | 2 onglets « document publié prochainement » (`ResearchTabs.jsx:6-26`) |
| About, AccessPlan, Accessibility, QualitySafety, TechnicalPlatform, PatientJourney, FAQ, Legal, PatientRights, Partners, LifeAtCenter, Careers, Research, Gallery, Sitemap | STATIQUE (i18n) | aucun import de `@/lib/api` |
| Testimonials | VIDE | `const reviews = []` |
| PatientResources (envoi) | ABSENT | échec codé en dur « Backend non configuré » |
| PatientReviews | ABSENT | idem |

Parcours formation : « S'inscrire à une formation » (`FormationTabs.jsx:56`) et le CTA bas de `TrainingCenter.jsx:48` ouvrent `/rendez-vous`, le formulaire de **rendez-vous médical**. Aucune option « Formation », aucun champ de cursus ; la demande part dans le CRM médical. Défaut de parcours (P1).

Aucun test frontend (ni vitest, jest, ni playwright).

## 3. Spécifications du 2 décembre 2026 ↔ existant

| Point | Statut | Écart / phase |
|---|---|---|
| §2.1 Options de RDV (7 services) | INTÉGRÉ (`Appointment.jsx:17`) | Un formulaire attendu sur l'accueil ? À confirmer. |
| §2.2 « Nos spécialités » (pathologies) | INTÉGRÉ, 7 pathologies | Le cahier cite AVC et Guillain-Barré ; les 5 autres sont des ajouts à faire valider. |
| §3 Unités de soins | INTÉGRÉ, provenance inconnue | Liste officielle à recevoir. Contenu à confirmer. |
| §4 Modalités de prise en charge (3) | INTÉGRÉ | — |
| §5 Formation, 3 onglets | INTÉGRÉ | Frais, durée, lieu MINEFOP issus de l'ancien site : à confirmer. Pas d'inscription dédiée (phase CMS/Portals). |
| §6 Recherche et innovation | PARTIEL | 2 documents manquants ; 3e onglet à clarifier. |
| §7 Photographies professionnelles | ABSENT | Action hors code ; images actuelles hébergées sur `centre.inaref.com`. |

## 4. Backend

Modèles : User, Service, Therapist, TherapistService, Article, Appointment, AuditLog, Contact, InboundRequest, NewsletterSubscriber. 4 migrations. Rôles : admin, editor, sales_manager, collaborator, viewer, user (sans connexion).

Matrice rôles ↔ permissions (`lib/permissions.ts:27-34`) :

| Rôle | Permissions |
|---|---|
| admin | tout (content r/w, crm read/write/assign/own, newsletter:manage, users:manage, audit:read) |
| editor | content:read, content:write |
| sales_manager | content:read, crm:read, crm:write, crm:assign, newsletter:manage |
| collaborator | content:read, crm:own |
| viewer | content:read, crm:read |

Contrôle d'accès admin posé une seule fois dans `app.ts:73-82` : toute nouvelle route `/api/admin/*` est protégée par défaut.

Fournisseurs externes : courriel (SMTP, pilote `log` interdit en production). SMS, WhatsApp, réseaux sociaux, IA, paiement, stockage objet, Redis : absents.

## 5. Matrice des données

| Catégorie | Modèles | Sensibilité |
|---|---|---|
| Public CMS | Service, Article, Therapist (voir P1-3) | publique |
| Privé CRM / admission | Appointment, Contact, InboundRequest, NewsletterSubscriber | personnelle ; `notes` et `message` peuvent contenir des données de santé |
| Comptes et traçabilité | User, AuditLog | secrets hachés, journal |
| Clinique / recherche | aucun | à garder hors CMS |

Aucun champ de consentement ni de durée de conservation dans le schéma.

## 6. Sources historiques (WordPress)

- `formations.inaref.com.zip` : WordPress 7.2, thème `royal-elementor-kit`, 9 plugins, 18 146 fichiers. `wp-config.php` présent (non lu).
- `cp1548508p07_for987.sql` : 59 tables préfixe `wp8p_`, 129 posts, **0 commande, aucun formulaire**. Contenu de démonstration (« My Blog », articles génériques). Pas d'export WXR.
- Valeur de migration faible. Le contenu INAREF réel est dans `recapitulatif sur INAREF/` (catalogue PDF, programme de stage, cahier de modifications, 7 vidéos, 6 logos de partenaires).
- Plan de migration partielle : récupérer 4 photos et 1 image après validation des droits ; redirections 301 depuis `/courses`, `/about`, `/contact` ; le reste est écarté. Conditionné à la réception d'un export complet (voir demande P0-2).

Demande à adresser à l'hébergeur : (1) sauvegarde complète datée, (2) export WXR « tout le contenu », (3) liste des comptes administrateurs et journaux d'accès, (4) confirmation que `wp-config.php`, `error_log` et le dump ne sont pas publics, (5) échéance d'hébergement et du domaine avec la zone DNS.

Droits à valider avant toute publication : 7 vidéos (consentement écrit, dont un témoignage de patiente après AVC), 6 logos de partenaires, 4 photos, `Logo_APPs_LAB.png`, image générée par IA.

## 7. Backlog

### P0
| Id | Constat | Critère d'acceptation |
|---|---|---|
| P0-1 | `.gitignore` n'exclut ni `*.sql` ni `*.zip` : le dump WordPress et les archives (dont `wp-config.php`) sont à un `git add -A` du dépôt. Vérifié : non suivis, absents de l'historique. | Given un `git add -A`, When le dump ou un zip est présent, Then rien n'est indexé. |
| P0-2 | Identifiants WordPress à considérer exposés : accès base, clés et sels, 5 comptes `wp8p_users` hachés, FTP/cPanel. | Rotation attestée par le propriétaire ; sels régénérés ; `xmlrpc.php` bloqué tant que le site reste en ligne. |

### P1
| Id | Constat | Phase | Critère d'acceptation |
|---|---|---|---|
| P1-1 | `crm:own` défini mais jamais appliqué : `viewer` et `sales_manager` voient tous les contacts, demandes et rendez-vous ; `collaborator` n'a aucun accès CRM utile (`contacts.service.ts:8-38`, `requests.service.ts:11-24`). | Secure | Given un compte `viewer` ou `sales_manager`, When il liste contacts, demandes et RDV, Then il ne voit que ceux dont il est propriétaire (`crm:own`) ; un test par rôle (`viewer`, `collaborator`, `sales_manager`, `editor`) échoue avant correctif et passe après. |
| P1-2 | Données de santé potentielles en clair (`notes`, `message`) ; la notification courriel les envoie à `NOTIFY_EMAIL` ; ni base légale, ni conservation, ni chiffrement. | Secure | Given une demande contenant `notes`/`message`, When elle est créée, Then base légale, durée de conservation et consentement sont enregistrés, et l'e-mail de notification ne contient plus le texte libre (ou le contenu est chiffré) ; décision écrite du propriétaire. |
| P1-3 | `GET /api/therapists` expose publiquement courriel et téléphone des médecins (`therapists.service.ts:6-14`). Intention de publication inconnue. | Secure | Given un visiteur anonyme, When il appelle `GET /api/therapists`, Then la réponse n'inclut ni e-mail ni téléphone sauf champs marqués publiables ; test d'API. |
| P1-4 | Pas de protection CSRF explicite ; atténué par `SameSite=Lax`, mais `requireAuth` accepte aussi un en-tête Bearer ; le JWT est aussi renvoyé dans le corps du login. | Secure | Given une requête mutante sans jeton CSRF ou avec seulement un en-tête Bearer, When elle cible une route cookie, Then elle est refusée ; le corps du login ne renvoie plus le JWT ; tests d'API. |
| P1-5 | Pilote courriel `log` : écrit le HTML complet, dont les liens de réinitialisation valides (autorisé hors production). | Secure | Given `NODE_ENV` ≠ production et `MAIL_DRIVER=log`, When un lien de réinitialisation est généré, Then aucun jeton valide n'apparaît dans les journaux ; test sur la sortie du pilote. |
| P1-6 | Parcours formation envoyé vers le rendez-vous médical. | Portals | Given la page d'une formation, When le visiteur clique sur l'appel à l'action, Then il arrive sur un parcours d'inscription formation et non sur le RDV médical ; test de parcours. |
| P1-7 | Aucun test frontend ; pas de tests des routes admin de contenu (articles, services, médecins) ni des rôles `viewer` / `collaborator` / `editor` sur le CRM. | Quality | Given la CI, When elle s'exécute, Then des tests couvrent les routes admin articles/services/médecins et les 4 rôles CRM, plus un test frontend de fumée ; couverture mesurée et publiée. |

### P2
| Id | Constat | Critère d'acceptation |
|---|---|---|
| P2-1 | HTML libre non assaini dans `Article.content` ; `imageUrl` et `photoUrl` non validés. Exploitable seulement si le frontend ne l'échappe pas (à tester). | Given un article contenant `<script>` ou `onerror=`, When il est affiché, Then le script ne s'exécute pas ; `imageUrl`/`photoUrl` n'acceptent que http(s) ; tests unitaire et de rendu. |
| P2-2 | Identifiants non validés et filtre `status` brut sur les rendez-vous ; listes publiques sans pagination. | Given un id non numérique ou un `status` hors liste, When la route RDV est appelée, Then réponse 400 ; les listes publiques acceptent `page`/`limit` bornés ; tests d'API. |
| P2-3 | Limiteurs de débit en mémoire (non partagés entre instances) ; pas de verrouillage de compte. | Given 5 échecs de connexion consécutifs, When un 6e essai arrive, Then le compte est temporairement verrouillé ; l'état des limiteurs survit à un redémarrage ou est partagé ; test d'intégration. |
| P2-4 | Un visiteur public est rattaché à la fiche existante du même courriel sans vérification (`intake.ts:26-31`). | Given un courriel déjà présent, When un visiteur soumet un formulaire avec ce courriel, Then ses données ne modifient pas la fiche existante sans vérification ; test d'API. |
| P2-5 | Audit incomplet : lectures CRM et écritures de contenu non tracées ; aucune purge ni rétention. | Given une lecture de fiche CRM ou une écriture de contenu, When elle a lieu, Then une entrée d'audit est créée ; une purge selon la durée de conservation est documentée et testée. |
| P2-6 | `/plateau-technique` et `/centre-medical` redirigés vers `/a-propos` (`redirects.js:26,33`), route inatteignable (HYPOTHÈSE, à tester navigateur). | Given un navigateur desktop et mobile, When on ouvre `/plateau-technique` et `/centre-medical`, Then la destination voulue est confirmée ou la redirection est justifiée ; test Playwright. |
| P2-7 | Sitemap : 13 URL, dont 2 cassées ; manque `/services/:id`, `/medecins/:id`, `/actualites/:id`. `manifest.json` référencé mais absent. | Given le sitemap généré, When on le valide, Then 0 URL cassée et les fiches détail y figurent ; `manifest.json` existe ou n'est plus référencé ; contrôle automatique. |
| P2-8 | Anti-bot de la newsletter inopérant : le champ piège n'est pas envoyé par le widget (`api.js:19` / `NewsletterWidget.jsx:20`). | Given le widget newsletter, When un robot remplit le champ piège, Then l'inscription est refusée côté serveur ; test d'API. |
| P2-9 | Rubrique Formation et listes de services en dur, sans traduction anglaise ; 9 chaînes identiques FR/EN. | Given la langue EN, When on ouvre Formation et les services, Then 0 chaîne identique FR/EN non justifiée ; test de parité des clés de traduction. |
| P2-10 | `AuthProvider` appelle `/api/auth/me` sur les pages publiques (401 en bruit). | Given une page publique, When elle se charge sans session, Then aucun appel `/api/auth/me` ni 401 dans la console ; test navigateur. |
| P2-11 | Dépendance à `centre.inaref.com` (image Open Graph, logo, images About/Home). | Given les pages publiques, When on inspecte les requêtes réseau, Then 0 requête vers `centre.inaref.com` pour les assets ; assets hébergés localement avec droits validés. |
| P2-12 | Pas de sauvegarde ni de restauration documentées pour la base ; aucun script. | Given la base de test, When on exécute le script de sauvegarde puis de restauration, Then les comptages de lignes avant/après sont identiques ; procédure rejouée et horodatée. |
| P2-13 | Accessibilité : `Label` sans `htmlFor` sur le rendez-vous, erreurs par toast seul, un `<img>` sans `alt` possible (`NewsPreview.jsx:68`) — non testés avec un lecteur d'écran. | Given le formulaire de RDV, When on l'audite (axe + lecteur d'écran), Then 0 violation sérieuse ou critique, chaque champ a un `label` associé et les erreurs sont annoncées dans la page. |

## 8. Architecture cible et lots

| Lot | Dépend de | Migrations prévues | Risque principal |
|---|---|---|---|
| Secure (01) | baseline verte | additives : consentement, rétention, propriétaire CRM | casser les rôles existants |
| Core (02) | Secure | modèle de sites/sous-domaines | portée multisite à valider |
| CMS (03) | Core | contenus versionnés | assainissement HTML |
| Experience (04) | CMS | aucune | régression visuelle sans tests |
| Portals (05) | Secure, CMS | inscriptions formation | validation médicale et juridique |
| Connect (06) | Secure | files de messages | comptes et conditions Meta à obtenir |
| Social (07) | Connect | jetons de comptes | conditions Meta, LinkedIn, X |
| Intelligent (08) | Secure | journal des appels | fournisseur IA et données de santé |
| Quality (09) | tous | aucune | couverture E2E |

Toute API externe : sandbox d'abord, coûts à confirmer sans souscription, aucune action réelle en test. Sauvegarde avant chaque migration ; migrations additives ; jamais de `migrate reset` ni de seed contre une base réelle.

## 8bis. Plan de sauvegarde et de retour arrière

Principes : aucune action destructive sans sauvegarde vérifiée ; migrations additives ; jamais de `migrate reset` ni de seed contre une base réelle ; production jamais modifiée automatiquement. Ce plan est écrit, **pas encore rejoué** (aucun script n'existe : P2-12).

| Étape | Action | Preuve attendue |
|---|---|---|
| Avant toute migration | `mysqldump --single-transaction --routines --triggers <base>` vers un fichier horodaté hors dépôt (jamais commité : cf. P0-1), copie chiffrée hors serveur | taille non nulle, `gunzip -t` OK, SHA-256 noté |
| Vérification | restaurer le dump dans une base jetable, comparer le nombre de lignes par table | comptages identiques |
| Fichiers | sauvegarder `backend/storage` (téléversements) et `.env` de production (hors dépôt) | liste de fichiers + SHA-256 |
| Déploiement | `prisma migrate deploy` uniquement ; version de l'API et du frontend précédentes conservées | numéro de version déployé noté |
| Retour arrière | 1) remettre la version précédente de l'API et du frontend ; 2) si une migration additive gêne, la laisser en place (colonnes ignorées) ; 3) en cas de corruption, restaurer le dump vérifié dans une base neuve puis basculer `DATABASE_URL` | test de santé `/api/health` et connexion admin |
| WordPress historique | ne pas l'arrêter ni le modifier avant réception de l'export WXR/SQL ; l'export demandé à l'hébergeur fait office de sauvegarde | export reçu et hashé |
| Fréquence cible | quotidienne, rétention 14 jours + 1 mensuelle (à confirmer par le propriétaire) | décision écrite |

## 9. Registre des sources et inconnues

| Inconnu | Impact | Qui |
|---|---|---|
| Contenu des pages WP `about`, `courses`, `contact` et des 6 produits | migration | à extraire du dump après tri |
| Contenu du catalogue PDF et du PDF généré | CMS Formation | INAREF |
| Droits des vidéos, photos et logos | publication | INAREF et partenaires |
| Site WordPress encore en ligne ? | exposition | hébergeur |
| Intention de publier les coordonnées des médecins | P1-3 | INAREF |
| Liste officielle des unités de soins ; frais MINEFOP | contenu | INAREF |
| Fournisseur IA, comptes Meta/LinkedIn/X, DNS/TLS, staging | phases 06 à 08 | INAREF |
| Règle de longueur des mots de passe à la création de compte (`createUserSchema` non lu) | Secure | à lire |
| `npm audit` frontend et backend | dépendances | baseline |

Les décisions et validations juridiques (loi camerounaise n° 2024/017) et médicales exigent une relecture humaine spécialisée ; ce document ne certifie aucune conformité.
