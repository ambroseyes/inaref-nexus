# Guide d'exploitation et de mise en production — INAREF Nexus

> **À lire d'abord : en production le cookie de session est `Secure`, donc HTTPS est obligatoire, y compris sur
> une adresse IP privée (réseau local, serveur de test).** Sans HTTPS, le navigateur n'envoie jamais le cookie et la
> connexion à `/admin/login` « réussit » puis échoue aussitôt. Pour un test en HTTP pur, il faut `NODE_ENV` autre
> que `production` (ce qui impose alors de ne pas exposer le serveur). [VÉRIFIÉ : `backend/src/lib/cookies.ts`,
> `secure: env.NODE_ENV === 'production'`]
>
> Ce document décrit l'état de la branche `main` au moment de sa rédaction (commit `c8fb7f2`). Tout est tiré
> du code du dépôt, avec le fichier source indiqué. Quand le dépôt ne contient pas l'information (hébergeur,
> domaine, fournisseur d'e-mail, politique de sauvegarde), c'est écrit **À DÉCIDER PAR LE PROPRIÉTAIRE**.
> Les exemples de valeurs sont factices (`CHANGE_ME_...`) : ne jamais y mettre de vrai secret dans le dépôt.
>
> Légende : **[VÉRIFIÉ]** = constaté dans le code ou les fichiers du dépôt. **[À FAIRE]** = action du propriétaire.
> **[NON VÉRIFIÉ]** = commande standard non exécutée ni testée ici.

## Sommaire

1. Architecture en bref
2. Variables d'environnement
3. Premier déploiement pas à pas
4. Mises à jour et retour arrière
5. Sauvegardes et restauration MySQL
6. E-mail
7. Sécurité
8. RGPD et contenu légal
9. Check-list de mise en production
10. État de la CI
11. Points connus à corriger (état de `main`)
12. Liste des décisions à prendre

---

## 1. Architecture en bref

| Brique | Technologie | Où dans le dépôt |
|---|---|---|
| Site public + back-office | Application React construite par Vite en fichiers statiques (`dist/`) | racine, `src/`, `vite.config.js`, `index.html` |
| API | Node.js + Express 5 + TypeScript, ports `PORT` (8000 par défaut) | `backend/src/` |
| Base de données | MySQL (Prisma 7 avec l'adaptateur MariaDB/MySQL) | `backend/prisma/schema.prisma` |
| E-mail | SMTP via nodemailer (ou mode `log` en développement) | `backend/src/notifications/mailer.ts` |
| Fichiers | Dossier `backend/storage/` servi sous `/storage` (aucune route d'envoi de fichier n'existe aujourd'hui) | `backend/src/app.ts` |

```
Visiteur / équipe (navigateur)
   |  HTTPS
   +--> Hébergement statique : fichiers de dist/ (pages, JS, CSS)
   |
   +--> HTTPS --> [reverse proxy / HTTPS : À DÉCIDER] --> API Express (node dist/server.js)
                                                          |-- MySQL (DATABASE_URL)
                                                          '-- serveur SMTP (MAIL_HOST)
```

Points qui découlent du code :

- Le site appelle l'API avec les cookies (`withCredentials: true`, `src/lib/apiClient.js`). La session est un
  cookie `httpOnly`, `sameSite: 'lax'` (`backend/src/lib/cookies.ts`). **Conséquence : le site et l'API doivent
  être sur le même « site » au sens des navigateurs** (par exemple `inaref.com` et `api.inaref.com`). Un site et
  une API sur deux domaines sans rapport ne garderaient pas la connexion. [VÉRIFIÉ]
- Le site utilise le routage côté navigateur (`react-router`, adresses comme `/services`, `/admin/demandes`).
  L'hébergement statique doit renvoyer `index.html` pour toute adresse inconnue, sinon un rafraîchissement de
  page donne une erreur 404. Aucun fichier de configuration d'hébergement n'existe dans le dépôt. [À FAIRE]
- Aucun `Dockerfile`, `docker-compose`, fichier `Procfile` ni configuration de reverse proxy n'existe dans le
  dépôt. **Hébergeur, domaine(s), méthode de démarrage du processus (systemd, PM2, conteneur, plateforme
  gérée) : À DÉCIDER PAR LE PROPRIÉTAIRE.** [VÉRIFIÉ : absence]

## 2. Variables d'environnement

### 2.1 Backend (fichier `backend/.env`, jamais dans git)

Source : `backend/src/config/envSchema.ts` (schéma) et `backend/src/config/env.ts` (lecture). Le dépôt ne contient pas de `backend/.env.example` : créez `backend/.env`
à la main avec le tableau ci-dessous. Si une valeur est invalide, l'API refuse de démarrer et affiche le nom de
la variable en cause. `backend/.env` est ignoré par git (`backend/.gitignore`).

| Variable | Obligatoire | Défaut | Exemple FACTICE | Risque si mal réglée |
|---|---|---|---|---|
| `NODE_ENV` | Fixée par `npm start` (voir 2.3) | `development` | `production` | Si le code compilé démarre sans elle (`node dist/server.js` direct), le démarrage est refusé (`nodeEnvGuard`). Voir 2.3. |
| `PORT` | Non | `8000` | `8000` | Port occupé : l'API ne démarre pas. |
| `FRONTEND_URL` | Oui | aucun | `https://CHANGE_ME.example` | Doit être une URL `http(s)` valide (sinon refus de démarrer). Sert à CORS (seule l'origine est retenue), au contrôle anti-CSRF (toute écriture `/api` dont l'`Origin`/`Referer` n'est pas exactement cette origine reçoit 403) et aux liens des e-mails. Faux : le site est bloqué par le navigateur (lectures et écritures refusées), les liens de réinitialisation sont cassés. |
| `MFA_ENCRYPTION_KEY` | Oui en production | dérivée de `JWT_SECRET` hors production | 64 caractères hexadécimaux (`openssl rand -hex 32`) | Clé AES-256 qui chiffre les secrets de double authentification en base. Obligatoire en production (refus de démarrer sinon). La perdre rend les secrets TOTP illisibles : les comptes concernés devront être réinitialisés par un administrateur. |
| `MFA_REQUIRED_FOR_STAFF` | Non | `false` | `true` | Si vrai, un compte du personnel sans facteur doit enrôler l'application d'authentification avant d'obtenir une session. À n'activer qu'une fois l'écran d'enrôlement du frontend livré. |
| `MFA_ISSUER` | Non | `INAREF Nexus` | `INAREF Nexus` | Nom affiché dans l'application d'authentification. |
| `DATABASE_URL` | Oui | aucun | `mysql://CHANGE_ME_USER:CHANGE_ME_PASSWORD@127.0.0.1:3306/CHANGE_ME_DB` | Mauvaise valeur : API et migrations en échec. Caractères spéciaux du mot de passe à encoder en `%xx`. |
| `JWT_SECRET` | Oui | aucun | `CHANGE_ME_64_hex_chars...` | Minimum 32 caractères et ne doit pas contenir `CHANGE_ME` (sinon refus de démarrer). Faible ou divulgué : n'importe qui peut forger une session. Voir 2.2. |
| `JWT_EXPIRES_IN` | Non | `12h` | `12h` | Durée de session ; le cookie a la même durée. |
| `TRUST_PROXY` | Non | `0` | `1` | Nombre exact de reverse proxys devant l'API. Voir 7.3. |
| `MAIL_DRIVER` | Oui en production | `log` | `smtp` | Doit valoir `smtp` en production, sinon refus de démarrer. `log` n'envoie rien. |
| `MAIL_HOST` | Oui si `smtp` | `127.0.0.1` | `smtp.CHANGE_ME.example` | Défaut inutilisable en production : aucun e-mail ne partirait. |
| `MAIL_PORT` | Non | `1025` | `587` | Mauvais port : échecs d'envoi (voir 6.1). |
| `MAIL_SECURE` | Non | `false` | `false` | `true` = TLS implicite dès la connexion (port 465). `false` = STARTTLS (587/25). Valeurs : `true` ou `false`. |
| `MAIL_REQUIRE_TLS` | Non | `true` | `true` | Exige STARTTLS quand `MAIL_SECURE=false` : échec plutôt que bascule en clair. Ignorée si `MAIL_SECURE=true`. Mettre `false` seulement pour un relais local sans TLS (MailHog, port 1025). |
| `MAIL_USER` | Non | vide | `CHANGE_ME_USER` | Si vide, connexion SMTP sans authentification. **Doit être défini avec `MAIL_PASSWORD`** (l'un sans l'autre : refus de démarrer). |
| `MAIL_PASSWORD` | Non | vide | `CHANGE_ME_PASSWORD` | Idem. Secret : jamais dans git. |
| `MAIL_FROM` | Non | `INAREF Nexus <no-reply@inaref.com>` | `INAREF <no-reply@CHANGE_ME.example>` | Si le domaine ne correspond pas à SPF/DKIM/DMARC, les messages tombent en spam. |
| `NOTIFY_EMAIL` | Non | vide | `equipe@CHANGE_ME.example` | Vide = aucun e-mail d'alerte (les demandes restent enregistrées en base). Doit être une adresse valide. |
| `DEBUG_ERRORS` | Non | `false` | `false` | Voir 2.3. Valeurs acceptées : `true` ou `false` uniquement. |

Variable lue uniquement par le script de seed (pas par l'API) : `ALLOW_PRODUCTION_SEED=1` autorise `npm run db:seed`
en `NODE_ENV=production` (voir 3.4). À ne pas mettre dans `backend/.env` de façon permanente.

Notes :

- `.env` est lu depuis le dossier où `node` est lancé (bibliothèque `dotenv`) : lancez l'API et Prisma depuis
  `backend/`. [VÉRIFIÉ : `import 'dotenv/config'` dans `env.ts` et `prisma.config.ts`]
- `DATABASE_URL` accepte `?allowPublicKeyRetrieval=true` pour MySQL 8 sur un réseau privé sans TLS
  (`backend/src/lib/databaseUrl.ts`). Aucune option TLS vers la base n'est prévue dans ce fichier : si MySQL est
  sur une autre machine, le chiffrement du lien est à traiter par le réseau (réseau privé, tunnel). **À DÉCIDER.**

### 2.2 `JWT_SECRET`

- Générer (commande système standard, [NON VÉRIFIÉ] ici) : `openssl rand -hex 32` donne 64 caractères.
  Copier le résultat dans `backend/.env` ; ne pas l'envoyer par e-mail ni le coller dans une conversation.
- Conséquence d'un changement de `JWT_SECRET` : **toutes les sessions en cours sont invalidées** (chacun doit se
  reconnecter). [VÉRIFIÉ : `backend/src/lib/jwt.ts`]
- La PR #17 (désinscription publique de la newsletter) est fusionnée : la clé des liens de désinscription est
  dérivée de `JWT_SECRET` (HMAC avec un contexte propre, `backend/src/modules/newsletter/unsubscribeToken.ts`).
  Changer le secret invalide donc **aussi les liens de désinscription déjà envoyés**. [VÉRIFIÉ]
- Autre mécanisme existant : chaque compte a un compteur `tokenVersion` ; il est incrémenté à la
  réinitialisation du mot de passe et à certaines modifications de compte, ce qui coupe les anciennes sessions
  de ce compte (`backend/src/middleware/requireAuth.ts`, `backend/src/modules/auth/auth.service.ts`).

### 2.3 `NODE_ENV` et `DEBUG_ERRORS`

- **`npm start` fixe `NODE_ENV=production`** (`backend/package.json` : `"start": "NODE_ENV=production node dist/server.js"`).
  Si on lance `node dist/server.js` directement sans `NODE_ENV`, le garde `nodeEnvGuard`
  (`backend/src/config/nodeEnvGuard.ts`, appelé au début de `env.ts`) **refuse le démarrage** avec un message clair,
  au lieu de retomber sur `development`. Hors code compilé (`ts-node-dev`), le défaut reste `development`. [VÉRIFIÉ]
  Effets de `production` :
  - le cookie de session est marqué `Secure` (envoyé seulement en HTTPS) (`backend/src/lib/cookies.ts`) ;
  - `MAIL_DRIVER=smtp` devient obligatoire (`env.ts`) ;
  - `DEBUG_ERRORS` est ignorée (`backend/src/middleware/errorHandler.ts`) ;
  - le client Prisma ne journalise que les erreurs (`backend/src/lib/prisma.ts`).
- **`DEBUG_ERRORS`** : si `true` et hors production, les erreurs inattendues (500) renvoient leur message brut au
  visiteur (chemins, noms d'hôte, requêtes internes possibles). Laisser `false`. En production elle est sans effet,
  mais ne dépendez pas de ce garde-fou : ne la mettez pas à `true`.

### 2.4 Frontend (variables `VITE_*`)

Une seule variable est lue dans le code : **`VITE_API_URL`** (`src/lib/apiClient.js`), l'adresse de l'API,
par exemple `https://api.CHANGE_ME.example` (sans barre finale).

Point essentiel : Vite **intègre la valeur dans les fichiers au moment de `npm run build`**. Elle n'est pas lue
au chargement de la page. Conséquences :

- il faut définir `VITE_API_URL` **avant** de lancer le build (variable d'environnement du shell, ou fichier
  `.env.production` à la racine ; les fichiers `.env*` sont ignorés par git) ;
- changer l'adresse de l'API oblige à **reconstruire et redéployer** le site ;
- si la variable est absente au build, les appels partent vers l'adresse du site lui-même et échouent.

## 3. Premier déploiement pas à pas

Prérequis : Node.js 22 (version utilisée par la CI, `.github/workflows/ci.yml` ; aucun champ `engines` n'impose
de version), un MySQL accessible avec une base vide et un utilisateur dédié aux droits limités à cette base.

Dans les commandes ci-dessous, tout est exécuté depuis `backend/` sauf mention contraire. [À FAIRE par le propriétaire ou son prestataire]

### 3.1 Construire le backend

```bash
cd backend
npm ci                      # installe aussi les outils de développement (nécessaires, voir note)
npx prisma generate         # génère le client Prisma (requis avant la compilation)
npm run build               # compile vers backend/dist/
```

Note : `prisma` (outil de migration), `typescript` et `ts-node-dev` sont des **devDependencies**
(`backend/package.json`). Une installation limitée à la production (`npm ci --omit=dev`) ne permettrait donc
ni `prisma migrate deploy` (`npm run db:deploy`), ni `prisma generate`, ni `npm run admin:create` (en revanche
`npm run admin:create:prod` tourne sur le code compilé, voir 3.5). Soit installer complètement sur la
machine qui construit et migre, soit faire ces étapes depuis une machine de confiance qui accède à la base.
`npx prisma generate`, `npm run build` sont les commandes de la CI. [VÉRIFIÉ]

### 3.2 Créer `backend/.env`

Remplir le tableau du paragraphe 2.1. Permissions restrictives sur le fichier (`chmod 600 backend/.env`,
[NON VÉRIFIÉ]).

### 3.3 Appliquer les migrations (jamais `migrate dev` ni `reset` en production)

```bash
npm run db:deploy          # = prisma migrate deploy
```

`npm run db:deploy` (`backend/package.json`) équivaut à `npx prisma migrate deploy`, la commande utilisée par la CI
et par le `README.md`. `npm run prisma:migrate` lance `prisma migrate dev` : **ne jamais l'utiliser en production**
(il peut proposer de réinitialiser la base). `prisma migrate reset` détruit toutes les données : interdit en
production. [VÉRIFIÉ : `backend/package.json`]

Migrations présentes (`backend/prisma/migrations/`) : `20260728125013_init`,
`20260728125454_add_token_version`, `20261210163553_roles_audit_log`, `20261211114126_crm_core`.

### 3.4 Charger des données de contenu (facultatif, attention)

`npm run db:seed` (`backend/prisma/seed.ts`) **supprime** toutes les lignes de `services`, `therapists` et
`therapist_service` avant de les recréer (`deleteMany`). Utile pour un tout premier remplissage d'une base vide ;
**à ne jamais relancer sur une base de production qui contient du contenu modifié par l'équipe.** En
`NODE_ENV=production`, le script **refuse de s'exécuter** sauf si `ALLOW_PRODUCTION_SEED=1` est défini
(`backend/src/lib/seedGuard.ts`, `backend/prisma/seed.ts`) ; ne l'ajouter que pour une base vide ou sauvegardée. Il ne crée aucun
compte utilisateur. Il s'exécute via `ts-node-dev` (devDependency). Les images de ce contenu pointent vers
`https://centre.inaref.com` (voir 11). [VÉRIFIÉ]

### 3.5 Créer le PREMIER compte administrateur

Commande en production : `npm run admin:create:prod` (`NODE_ENV=production node dist/cli/createAdmin.js`, code
compilé par `npm run build`, aucune dépendance de développement requise à l'exécution). En développement :
`npm run admin:create` (`ts-node-dev`). Programme : `backend/src/cli/createAdmin.ts`. Options : `--email`,
`--password`, `--name` (défaut `Admin`), `--yes`. Le mot de passe fait **12 caractères minimum** (`PASSWORD_MIN_LENGTH`
dans `backend/src/modules/auth/auth.validation.ts`) ; l'invite affiche aussi 12.

Pour ne pas laisser le mot de passe dans l'historique du shell, **ne pas utiliser `--password`**. Lancer
seulement :

```bash
npm run admin:create:prod -- --email admin@CHANGE_ME.example --name "CHANGE_ME"
```

Le programme demande alors le mot de passe à l'écran. La saisie est **masquée** (l'écho des caractères est coupé
dans `prompt(..., hidden = true)`) et n'est pas écrite dans l'historique. **Limite : ce masquage n'a pas été testé
dans un vrai terminal** (vérifié par lecture du code seulement) ; faire la saisie dans un terminal privé. Si l'e-mail
existe déjà, le programme affiche son rôle et son état et **demande une confirmation** (`--yes` pour un usage non
interactif) avant de le promouvoir administrateur ; la promotion ne change pas son mot de passe, **réactive** le compte,
**révoque ses sessions** et est tracée dans l'audit (`admin.promoted_via_cli`, de même `admin.created_via_cli` à la
création). L'e-mail est contrôlé (espaces, casse, format) avant toute requête en base. Si l'API privée de `readline`
utilisée pour le masquage est absente (autre version de Node), la saisie est refusée plutôt qu'affichée en clair.
Ensuite, créer les autres comptes depuis le back-office (menu équipe, route `/admin/equipe`), voir 7.5. [VÉRIFIÉ]

### 3.6 Démarrer l'API

```bash
npm start      # exécute: NODE_ENV=production node dist/server.js
```

À lancer depuis `backend/` (le dossier `storage/` et `.env` sont lus relativement à ce dossier). Le processus doit
être redémarré automatiquement en cas de crash et au redémarrage de la machine : gestionnaire de processus
**À DÉCIDER** (systemd, PM2, conteneur, service de la plateforme choisie). L'API écoute sur `PORT` et journalise
sur la sortie standard (pas de bibliothèque de journalisation dédiée). [VÉRIFIÉ : `backend/src/server.ts`]

### 3.7 Construire et publier le site

```bash
# depuis la racine du dépôt
npm ci
VITE_API_URL=https://api.CHANGE_ME.example npm run build     # produit dist/
```

Publier le contenu de `dist/` sur l'hébergement statique, avec le renvoi vers `index.html` (voir 1). Fichiers
publics inclus : `public/robots.txt`, `public/sitemap.xml` (qui citent `https://inaref.com`, à adapter si le domaine
final diffère) et `public/formation/`. `index.html` référence `/manifest.json`, qui **n'existe pas** dans
`public/` (erreur 404 sans gravité, à corriger ou à retirer). [VÉRIFIÉ]

### 3.8 Vérifier la santé

- `GET /up` répond `{"status":"ok"}` (200) quand la base répond, et `{"status":"unavailable"}` avec le code **503**
  sinon (`backend/src/app.ts`). Elle exécute `SELECT 1` avec un délai de 2 s (`HEALTH_TIMEOUT_MS`) et **met le
  résultat en cache 3 s** (`HEALTH_CACHE_MS`, `backend/src/lib/health.ts`) : une panne de MySQL peut donc mettre
  jusqu'à 3 s à apparaître. La route est publique, limitée à **120 requêtes/min par IP** (`HEALTH_RATE_LIMIT`,
  `backend/src/middleware/healthLimiter.ts`) ; au-delà : 429. Aucun détail d'erreur n'est renvoyé. [VÉRIFIÉ]
- Vérifications manuelles après démarrage : ouvrir le site, se connecter sur `/admin/login`, envoyer le
  formulaire de contact, vérifier qu'une ligne apparaît dans `/admin/demandes` et que l'e-mail arrive (voir 6.3).

### 3.9 Déploiement Docker + Caddy observé sur le serveur de test 192.168.88.148

> **Mise à jour du 16 décembre 2026** : le reverse proxy publie désormais le port **9010** (et plus le port 80) :
> `http://192.168.88.148:9010`. `FRONTEND_URL` vaut `http://192.168.88.148:9010` : depuis le contrôle anti-CSRF, toute
> écriture dont l'`Origin` n'est pas exactement cette adresse reçoit 403. Sauvegarde d'avant la mise à jour :
> `~/backups/inaref-db-20261216-135750.sql.gz` (base) et dossiers `api-`/`dist-` du même horodatage.
> Retour arrière : remettre l'ancien `api` (`api.old-20261216-135750`) et le `dist-…` sauvegardé, remettre `FRONTEND_URL` et
> `9010:80` → `80:80`, puis `docker compose up -d` ; la migration MFA est additive, l'ancienne version l'ignore.

Constaté le 14 décembre 2026 en lecture sur le serveur (Ubuntu, Docker, aucun Node ni MySQL installés sur l'hôte). **C'est un
serveur de test sur réseau local, pas une configuration de production** : HTTP seulement (pas de HTTPS, donc le cookie
`Secure` de la production n'y fonctionnerait pas), `NODE_ENV=development`, pilote d'e-mail `log` (aucun e-mail réel).
Les fichiers de ce serveur ne sont pas dans le dépôt ; aucune valeur de `.env` ni aucun secret n'est reproduit ici.

- **Reverse proxy commun** (`~/stack`, projet compose `edge`) : conteneur `caddy:2-alpine` qui publie le port 80. Son
  `Caddyfile` écoute en `:80` (HTTP), envoie **`/api/*` et `/storage/*` vers le conteneur de l'API** (port 8000) et sert le
  site statique pour le reste (`try_files {path} /index.html`, indispensable au routage côté navigateur). Le dossier du
  site est monté en lecture seule depuis l'hôte (`~/inaref-site/dist`). Site et API partagent la même origine, ce qui
  convient au cookie `sameSite=lax`. Un seul proxy devant l'API : `TRUST_PROXY=1` (7.3).
- **Application** (`~/stack/inaref`, projet compose `inaref`) : deux conteneurs. `db` (`mysql:8.4`, volume nommé pour
  les données, contrôle de santé) et `api` (image construite depuis `~/stack/inaref/api` avec un `Dockerfile` basé sur
  `node:22-bookworm-slim`, qui installe tout, compile avec `npm run build` et lance `node dist/server.js`). Réseaux :
  `internal` (API ↔ base) et `proxy` (API ↔ Caddy). La base n'est pas publiée sur l'hôte. Les secrets (mots de passe de
  la base, `JWT_SECRET`) viennent d'un fichier `.env` hors dépôt, en droits 600.
- **Volumes** : base MySQL, dossier d'envois de l'API (`uploads`) et état de Caddy sont sur des volumes Docker, pas dans
  les conteneurs.
- **Migrations** : jamais au démarrage de l'API. À lancer à la demande :
  `docker compose run --rm api npx prisma migrate deploy` (la CLI `prisma` est dans l'image car les dépendances de
  développement y sont installées). `npx prisma migrate status` indique s'il reste des migrations en attente (lecture seule).
- **Mise à jour constatée** : (1) dump de la base avec `mysqldump` exécuté dans le conteneur `db` et copie des anciens
  dossiers `api` et `dist` ; (2) envoi des nouvelles sources dans un dossier voisin, **construction de l'image de
  prévisualisation sans toucher au service**, puis `migrate status` ; (3) remplacement du dossier `api`,
  `docker compose build api` puis `docker compose up -d api` ; (4) remplacement du **contenu** de `dist/` sur place (le
  dossier est monté dans Caddy : le renommer ne serait pas vu par le conteneur) ; (5) vérification de `/up` depuis le
  conteneur et des routes publiques depuis un poste du réseau.
- **À faire pour une vraie production** : HTTPS (par exemple un bloc Caddy avec un nom de domaine, ou un certificat
  interne), `NODE_ENV=production`, `MAIL_DRIVER=smtp` avec les variables `MAIL_*`, `FRONTEND_URL` en `https://…`, sauvegarde
  automatique de la base hors du serveur et test de restauration.

## 4. Mises à jour et retour arrière

### 4.1 Procédure de mise à jour

1. **Sauvegarder la base** (section 5) et conserver le dossier `dist/` précédent (backend et site).
2. Récupérer la nouvelle version (`git pull` ou nouvelle archive), puis `npm ci` dans `backend/` et à la racine.
3. Backend : `npx prisma generate`, `npm run build`, `npx prisma migrate deploy`, puis redémarrer le processus.
4. Site : `npm run build` avec `VITE_API_URL`, publier `dist/`.
5. Vérifier la santé (3.8) et un parcours de connexion.

Ordre à retenir : **migrations d'abord (additives), puis nouveau code API, puis nouveau site.**

### 4.2 Retour arrière

- **Code** : redéployer le `dist/` précédent de l'API et du site (ou revenir au commit précédent et reconstruire).
  Cela marche sans risque tant que les migrations appliquées sont compatibles avec l'ancien code (4.3).
- **Base** : Prisma n'offre **pas** de migration « descendante » automatique. Pour annuler une migration, il faut
  soit restaurer la sauvegarde faite avant la mise à jour (perte des données saisies depuis), soit écrire une
  migration corrective. D'où l'importance de la sauvegarde de l'étape 1 et de migrations compatibles.

### 4.3 Règles pour les migrations (expand / contract)

1. **Ajouter d'abord, supprimer plus tard.** Une version de l'application ajoute colonnes/tables (avec valeur par
   défaut ou nullables) sans rien casser pour l'ancien code ; le code est ensuite déployé ; la suppression de
   l'ancien élément se fait dans une mise à jour **ultérieure**, quand plus aucun code ne l'utilise.
2. Ne jamais renommer ni supprimer une colonne dans la même mise à jour que le code qui cesse de l'utiliser.
3. Toujours tester la migration sur une copie de la base de production restaurée avant de l'appliquer.
4. Ne jamais modifier une migration déjà appliquée (`backend/prisma/migrations/`) ; en créer une nouvelle.
5. Jamais `migrate dev` / `migrate reset` / `db push` sur la production.

## 5. Sauvegardes et restauration MySQL

Le dépôt ne contient aucune politique ni script de sauvegarde. **Fréquence, rétention, lieu de stockage
(hors de la machine de production), chiffrement des sauvegardes, personne responsable : À DÉCIDER PAR LE
PROPRIÉTAIRE.** Options : sauvegarde fournie par l'hébergeur de la base ; tâche planifiée (cron) exécutant
`mysqldump` ; les deux.

Commandes génériques MySQL [NON VÉRIFIÉES ici] :

```bash
# Sauvegarde (le mot de passe est demandé à l'écran avec -p, pas dans l'historique)
mysqldump --single-transaction --routines -h HOTE -u CHANGE_ME_USER -p CHANGE_ME_DB > sauvegarde-AAAA-MM-JJ.sql

# Restauration dans une base VIDE (idéalement une base de test)
mysql -h HOTE -u CHANGE_ME_USER -p CHANGE_ME_DB < sauvegarde-AAAA-MM-JJ.sql
```

Les sauvegardes contiennent des données personnelles et des empreintes de mots de passe : les stocker chiffrées,
avec accès restreint (voir 8).

**Test de restauration obligatoire avant le lancement** : restaurer une sauvegarde dans une base de test,
pointer une API de test dessus, se connecter et vérifier les contenus. Une sauvegarde jamais restaurée n'est pas
une sauvegarde. Penser aussi à `backend/storage/uploads/` s'il est utilisé un jour (il est vide et ignoré par git ;
aucune route d'envoi de fichier n'existe aujourd'hui).

## 6. E-mail

### 6.1 Réglages SMTP

Variables : `MAIL_DRIVER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_REQUIRE_TLS`, `MAIL_USER`,
`MAIL_PASSWORD`, `MAIL_FROM` (tableau 2.1). Fournisseur SMTP (serveur propre, service d'envoi transactionnel,
messagerie de l'hébergeur) : **À DÉCIDER PAR LE PROPRIÉTAIRE.**

TLS (`backend/src/notifications/mailer.ts`) : `secure` = `MAIL_SECURE` ; `requireTLS` = `MAIL_REQUIRE_TLS` quand
`MAIL_SECURE=false`. Par défaut (`MAIL_SECURE=false`, `MAIL_REQUIRE_TLS=true`) : port 587 en STARTTLS **obligatoire**
(échec si le serveur ne le propose pas, pas de bascule en clair). Pour le port 465 : `MAIL_SECURE=true`. Délais de
8 secondes sur la connexion SMTP. Le contenu de l'e-mail est envoyé en HTML uniquement. [VÉRIFIÉ]

### 6.2 Quels e-mails sont envoyés

1. Lien de réinitialisation de mot de passe (valable 30 minutes), vers `FRONTEND_URL/reset-password?token=...`.
2. Alerte à `NOTIFY_EMAIL` pour chaque demande entrante (contact, rendez-vous, newsletter). Le contenu visiteur est
   échappé et l'objet est assaini. Le lien « Ouvrir dans le back-office » de cet e-mail pointe vers
   `FRONTEND_URL/admin/demandes`, la route réelle du site (`mailer.ts`, `src/App.jsx`). [VÉRIFIÉ]

Aucun e-mail n'est envoyé aux abonnés de la newsletter ni aux patients.

### 6.3 Authentification du domaine d'envoi (côté DNS)

Pour que les messages n'arrivent pas en spam, le domaine utilisé dans `MAIL_FROM` doit publier, chez le gestionnaire
de DNS du domaine (**fournisseur DNS : À DÉCIDER / à identifier**) :

- **SPF** : un enregistrement TXT qui liste les serveurs autorisés à envoyer pour le domaine (la valeur exacte est
  donnée par le fournisseur SMTP choisi) ;
- **DKIM** : une clé publique TXT fournie par le fournisseur SMTP, qui signe les messages ;
- **DMARC** : un enregistrement TXT `_dmarc` qui dit quoi faire des messages non authentifiés (commencer par une
  politique de simple surveillance, puis durcir).

Aucun domaine n'est inventé ici : utiliser celui que le propriétaire aura choisi.

### 6.4 Test d'envoi réel à prévoir

Le projet n'a été testé qu'avec `MAIL_DRIVER=log` (tests automatisés, `backend/tests/setupEnv.ts` et la CI).
**Aucun envoi SMTP réel n'a été validé.** Avant le lancement, [À FAIRE] : (a) demander une réinitialisation de
mot de passe pour un compte de test et vérifier la réception, hors spam, avec le bon lien ; (b) envoyer le
formulaire de contact et vérifier l'alerte `NOTIFY_EMAIL` ; (c) contrôler en-têtes SPF/DKIM/DMARC « pass » dans
le message reçu.

## 7. Sécurité

### 7.1 Protections en place [VÉRIFIÉ dans le code]

| Protection | Fichier |
|---|---|
| En-têtes de sécurité HTTP (`helmet`) | `backend/src/app.ts` |
| CORS limité à une seule origine (`FRONTEND_URL`), avec cookies | `backend/src/app.ts` |
| Cookie de session `httpOnly`, `sameSite=lax`, `Secure` en production, durée = durée du jeton | `backend/src/lib/cookies.ts` |
| Jetons JWT HS256 imposés à la signature et à la vérification ; révocation par `tokenVersion` ; comptes désactivables (`isActive`) | `backend/src/lib/jwt.ts`, `backend/src/middleware/requireAuth.ts` |
| Mots de passe hachés (bcrypt), minimum 12 caractères | `backend/src/lib/password.ts`, `backend/src/modules/auth/auth.validation.ts` |
| Limitation de débit : connexion (20/min par IP, 5/min par e-mail+IP), mot de passe oublié (10/min par IP, puis 3/min par e-mail+IP), réinitialisation (10/min), formulaires publics et désinscription newsletter (5/min par IP), recherche publique (30/min par IP), `/up` (120/min par IP) | `backend/src/middleware/rateLimiters.ts`, `backend/src/middleware/healthLimiter.ts` |
| Audit des connexions, des demandes de réinitialisation (`auth.password_reset_requested`) et des réinitialisations effectives (`auth.password_reset`), sans jeton ; un compte désactivé ne peut pas réinitialiser son mot de passe | `backend/src/modules/auth/auth.service.ts` |
| Validation des entrées avec zod, taille JSON limitée à 2 Mo | `backend/src/middleware/validate.ts`, `backend/src/app.ts` |
| Erreurs 500 sans détail (« Erreur interne. ») | `backend/src/middleware/errorHandler.ts` |
| Permissions par rôle appliquées une fois pour toutes les routes `/api/admin/*` | `backend/src/app.ts`, `backend/src/lib/permissions.ts` |
| Journal d'audit des opérations sensibles (table `audit_logs`) | `backend/src/lib/audit.ts` |
| Pièges anti-robots (champ caché `website`) sur contact et newsletter | `backend/src/modules/crm/publicForms.routes.ts` |
| Fichiers statiques sans fichiers cachés ni listing | `backend/src/app.ts` |
| Messages anti-énumération (même réponse pour newsletter connue/inconnue) | `backend/src/modules/crm/publicForms.routes.ts` |
| Contenu visiteur échappé dans les e-mails d'alerte | `backend/src/lib/escapeHtml.ts`, `mailer.ts` |

### 7.2 À la charge de l'hébergeur / du propriétaire [À FAIRE]

- **HTTPS** pour le site ET l'API (obligatoire : le cookie `Secure` n'est pas envoyé en HTTP, même sur IP privée). Certificats : **À DÉCIDER** (fournis par l'hébergeur, Let's Encrypt, etc.).
- **En-têtes de sécurité du site statique** : `helmet` ne protège que les réponses de l'API ; les fichiers de `dist/`
  sont servis par l'hébergeur, et **aucune configuration d'en-têtes n'existe dans le dépôt** (`public/` ne contient
  ni `_headers` ni équivalent). À configurer côté hébergeur : `Content-Security-Policy` (adapter aux sources réelles :
  l'API, Google Fonts, `centre.inaref.com` pour les images), `Strict-Transport-Security` (HSTS), `Referrer-Policy`
  (par exemple `strict-origin-when-cross-origin`), et au minimum `X-Content-Type-Options: nosniff`. [VÉRIFIÉ : absence]
- Pare-feu : n'exposer que 80/443 ; MySQL non joignable depuis Internet ; port de l'API (`PORT`) joignable seulement par le reverse proxy.
- Mises à jour de sécurité du système, de Node.js et des dépendances (`npm audit`, [NON VÉRIFIÉ]).
- Sauvegardes (section 5), surveillance de disponibilité, rotation des journaux : **À DÉCIDER**.

### 7.3 `TRUST_PROXY` derrière un reverse proxy

Le code n'active `trust proxy` que si `TRUST_PROXY` > 0 (`backend/src/app.ts`) ; **la valeur par défaut est 0**.
Les limiteurs de débit se basent sur l'adresse IP vue par Express (`req.ip`).

- Si l'API est derrière **un** reverse proxy (cas courant) et que `TRUST_PROXY` reste à 0, **toutes les requêtes
  semblent venir de l'IP du proxy** : les limites de débit sont alors partagées par tous les visiteurs, et
  5 envois de formulaire par minute pour le monde entier suffisent à bloquer tout le monde.
- Si `TRUST_PROXY` est trop élevé, l'en-tête `X-Forwarded-For` peut être falsifié par le client pour contourner
  les limites.
- Régler le nombre **exact** de proxys (par exemple `1` pour un seul reverse proxy). Nombre réel : **dépend de
  l'hébergement choisi, À DÉCIDER**. Vérifier après déploiement que deux visiteurs différents ont des IP différentes.
- **Limitation** : les compteurs de limitation sont stockés **en mémoire du processus** (pas de Redis ni de base).
  Ils sont remis à zéro à chaque redémarrage et ne sont pas partagés entre plusieurs processus. **N'exécuter
  qu'un seul processus d'API** (pas de mode cluster ni plusieurs instances derrière un répartiteur) tant que ce
  point n'est pas traité. [VÉRIFIÉ : `express-rate-limit` sans magasin externe]

### 7.4 Rotation des secrets

- `JWT_SECRET` : changer en cas de fuite, et au moins périodiquement (fréquence **À DÉCIDER**). Effet : tout le monde
  doit se reconnecter (2.2). Procédure : générer un nouveau secret, remplacer dans `backend/.env`, redémarrer l'API.
- Mot de passe MySQL (`DATABASE_URL`) et mot de passe SMTP : changer côté serveur, puis dans `backend/.env`, redémarrer.
- Mot de passe d'un compte d'équipe compromis : le réinitialiser (incrémente `tokenVersion` et coupe ses sessions)
  ou désactiver le compte.

### 7.5 Rôles et moindre privilège

Rôles (`backend/src/lib/permissions.ts`) :

| Rôle | Permissions |
|---|---|
| `admin` | toutes (contenu, CRM, affectation, newsletter, gestion des comptes, journal d'audit) |
| `editor` | lecture et écriture du contenu (médecins, services, articles) |
| `sales_manager` | lecture du contenu, lecture/écriture/affectation CRM, newsletter |
| `collaborator` | lecture du contenu uniquement **en pratique** : le rôle porte `crm:own`, mais aucune route ne l'exige (les routes CRM exigent `crm:read`/`crm:write`, `backend/src/app.ts`), donc **un collaborateur n'a aucun accès au CRM** aujourd'hui. Le filtrage « ses propres éléments » n'est pas appliqué. |
| `viewer` | lecture du contenu et du CRM, aucune écriture |
| `user` | aucun droit (compte public sans accès au back-office) |

Recommandation : un seul ou deux comptes `admin` (créés par `admin:create`, 3.5) ; donner à chaque personne le rôle
le plus faible qui suffit ; désactiver (`isActive`) les comptes des personnes qui partent plutôt que de partager un
mot de passe. Les comptes d'équipe se créent dans le back-office (API `POST /api/admin/users`, réservée aux `admin`).
La page `/register` a été supprimée (PR #19) : `/register` redirige vers `/admin/login` (`src/App.jsx`), et l'API n'a
aucune route d'inscription (`backend/src/modules/auth/auth.routes.ts` : login, forgot/reset password, me, logout).
Il n'y a pas d'inscription publique : les comptes sont créés par un `admin`.

## 8. RGPD et contenu légal

### 8.1 Ce que le code stocke (`backend/prisma/schema.prisma`)

| Table | Données personnelles |
|---|---|
| `users` | nom, e-mail, mot de passe haché, rôle (équipe) |
| `contacts` | nom, e-mail, téléphone, organisation, fonction, ville, pays, notes, source |
| `inbound_requests` | objet et message libre des demandes (contact, rendez-vous, newsletter) |
| `appointments` | nom, téléphone, e-mail, civilité, service, date souhaitée, **notes** (peuvent contenir des informations de santé saisies librement) |
| `newsletter_subscribers` | e-mail, statut, dates d'inscription et de désinscription |
| `audit_logs` | actions de l'équipe (identifiant de compte, entité, métadonnées) |

Les demandes sont enregistrées avant toute notification ; les contacts sont archivés (`archivedAt`) plutôt que supprimés.
Il n'existe pas de purge automatique, ni de route de suppression/anonymisation « droit à l'effacement » pour un
visiteur. [VÉRIFIÉ]

### 8.2 Désinscription de la newsletter : état réel

- La PR #17 est fusionnée : une **désinscription publique** existe (page `/newsletter/desinscription`, API
  `POST /api/newsletter/unsubscribe`, limitée à 5/min par IP, jeton signé dérivé de `JWT_SECRET`, voir 2.2). L'équipe
  peut aussi passer un abonné en `unsubscribed` depuis `/admin/newsletter`. Une personne déjà inscrite ou désinscrite
  ne peut pas se réinscrire par le formulaire public (volontaire).
- Le code ne contient **aucun envoi de newsletter** aux abonnés. **Double opt-in non implémenté** : un abonné est
  enregistré dès la saisie de son e-mail, sans confirmation par lien ; décision produit en attente (voir 12).

### 8.3 Conservation

Le texte légal dit seulement que les données sont conservées « pendant la durée nécessaire à la finalité ». Durées
précises par catégorie (demandes, rendez-vous, abonnés, journaux, sauvegardes) : **À DÉCIDER PAR LE PROPRIÉTAIRE**
(avec avis d'un juriste du pays concerné). Le code n'applique aucune durée.

### 8.4 Mentions légales présentes sur le site

Page `/mentions-legales` (`src/pages/Legal.jsx`, textes dans `src/locales/pages.fr.json`) : éditeur, objet, propriété
intellectuelle, confidentialité, données de santé, cookies, conditions, responsabilité, droit applicable (camerounais),
bouton de contact pour exercer ses droits. **Le texte lui-même signale qu'il est incomplet** : numéro
d'immatriculation et hébergeur « seront complétés par l'administration de l'INAREF ». Il ne cite pas de responsable
du traitement ni de délégué/contact dédié aux données personnelles, ni de procédure précise d'exercice des droits.
Pas de bandeau de consentement aux cookies dans le dépôt (le texte indique seulement des cookies techniques ;
à vérifier si des services tiers sont ajoutés). Le site charge des polices depuis Google Fonts
(`src/index.css`), ce qui transmet l'adresse IP du visiteur à un tiers : **à évaluer / À DÉCIDER**.
Contenu légal définitif, base légale, registre des traitements : **À DÉCIDER PAR LE PROPRIÉTAIRE**.

## 9. Check-list de mise en production

Cocher chaque ligne. **BLOQUANT** = ne pas ouvrir au public tant que ce n'est pas fait.

### Avant

- [ ] **BLOQUANT** Hébergeur, domaine(s), HTTPS, reverse proxy choisis (À DÉCIDER).
- [ ] **BLOQUANT** `backend/.env` complet : `NODE_ENV=production`, `FRONTEND_URL` exact, `DATABASE_URL`, `JWT_SECRET` aléatoire de 32+ caractères, `MAIL_DRIVER=smtp` et réglages SMTP.
- [ ] **BLOQUANT** `TRUST_PROXY` réglé selon l'hébergement (7.3) ; un seul processus d'API.
- [ ] **BLOQUANT** Fournisseur SMTP choisi, SPF/DKIM/DMARC publiés (6.3), test d'envoi réel réussi (6.4).
- [ ] **BLOQUANT** Politique de sauvegarde décidée, première sauvegarde faite ET **restauration testée** (5).
- [ ] **BLOQUANT** Mentions légales complétées (immatriculation, hébergeur, responsable des données) (8.4).
- [ ] **BLOQUANT** Avant tout envoi de newsletter : décision sur le double opt-in (8.2, point ouvert). La désinscription publique existe (PR #17).
- [ ] **BLOQUANT** HTTPS actif (cookie `Secure`) et en-têtes de sécurité (CSP, HSTS, Referrer-Policy) configurés côté hébergeur du site statique (7.2).
- [ ] `VITE_API_URL` défini pour le build du site (2.4).
- [ ] Domaine de `public/sitemap.xml`, `public/robots.txt`, `index.html` vérifié (3.7).
- [ ] Vérifié dans le dépôt : migrations, rôles, protections du chapitre 7.1, aucun `.env` versionné (`git ls-files` ne montre que `backend/src/config/env.ts`, `backend/tests/setupEnv.ts` et `backend/postman/INAREF-Nexus.postman_environment.json` comme fichiers au nom contenant « env » (ce dernier ne contient pas de valeur secrète : variables vides)).

### Pendant

- [ ] Sauvegarde de la base juste avant.
- [ ] `npm ci`, `npx prisma generate`, `npm run build` (backend), puis `npm run db:deploy`.
- [ ] Création du premier administrateur sans mot de passe en argument : `npm run admin:create:prod` (3.5).
- [ ] Démarrage supervisé de l'API (redémarrage automatique) ; build du site avec `VITE_API_URL`, publication de `dist/`.
- [ ] Renvoi de toutes les adresses vers `index.html` sur l'hébergement statique.

### Après

- [ ] `GET /up` répond 200 (503 si la base est injoignable) ; connexion à `/admin/login` OK ; cookie marqué `Secure` (outils du navigateur).
- [ ] Un formulaire de contact apparaît dans `/admin/demandes` et l'alerte e-mail arrive.
- [ ] Réinitialisation de mot de passe : e-mail reçu, lien valide.
- [ ] Deux visiteurs depuis deux IP n'ont pas la même limite de débit (7.3).
- [ ] Supervision de disponibilité mise en place (À DÉCIDER) ; comptes d'équipe créés avec le rôle minimal.
- [ ] Aucune valeur secrète dans les journaux ni dans git.

## 10. État de la CI

Fichier unique : `.github/workflows/ci.yml`, déclenché sur les poussées vers `main` et sur chaque pull request.

- Job `frontend` : `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` (Node 22).
- Job `backend` : MySQL 8.4 jetable, secret `JWT_SECRET` généré à chaque exécution, puis `npm ci`,
  `npx prisma generate`, `npx prisma migrate deploy`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm test`.
- Aucun déploiement automatique n'existe.

**La CI GitHub ne tourne pas actuellement** (compte verrouillé pour facturation, d'après le propriétaire du dépôt).
**Aucune exécution de ces workflows n'a donc validé le code actuel.** Les vérifications annoncées dans les PR ont été
faites en local par leurs auteurs. Avant la mise en production, relancer à la main, sur la version exacte à déployer :
`npm run lint`, `npm run typecheck`, `npm run build` à la racine ; `npx tsc --noEmit`, `npm run lint`,
`npm run build`, `npm test` dans `backend/` (le test exige une base MySQL de test, `backend/.env.test`).

## 11. Points connus à corriger (état de `main`)

Écarts constatés entre le code et ce dont l'exploitation a besoin. Les PR #17 (désinscription), #18, #19 (réinitialisation
côté site, retrait de `/register`), #20, #21 (durcissement production) et #28 (`/up`, validations env) sont fusionnées ;
la PR de cette série (auth, nettoyages, docs) aussi une fois fusionnée. Les points de l'ancienne liste désormais corrigés
sont retirés ; restent :

| Point | État sur `main` | Correctif |
|---|---|---|
| `prisma` en devDependency | Vrai (3.1) ; le script `npm run db:deploy` existe | Installer les devDependencies sur la machine de migration |
| `TRUST_PROXY` = 0 par défaut | Vrai (7.3) | À régler selon l'hébergement |
| Limitation de débit en mémoire (un seul processus) | Vrai (7.3) | Un seul processus d'API |
| Images chargées depuis `https://centre.inaref.com` (ancien site) | Vrai : `index.html`, graines `backend/prisma/seed.ts` et 12 fichiers de `src/` y renvoient. Si l'ancien site disparaît, les images disparaissent. À rapatrier ou héberger : **À DÉCIDER** | n/a |
| `/manifest.json` référencé mais absent | Vrai | Non corrigé |
| En-têtes de sécurité du site statique absents du dépôt | Vrai (7.2) | À configurer chez l'hébergeur |
| Permission `crm:own` non appliquée (collaborateur sans accès CRM) | Vrai (7.5) | Décision produit |
| Double opt-in newsletter absent | Vrai (8.2) | Décision produit, non implémenté |
| `npm run db:seed` supprime des données | Vrai (3.4), protégé par `ALLOW_PRODUCTION_SEED=1` | n/a |

### Écarts avec la documentation existante

- `README.md` : décrit `npx prisma migrate deploy` et `TRUST_PROXY`, cohérent avec le code ; ne mentionne ni `NODE_ENV`,
  ni `FRONTEND_URL`, ni `DATABASE_URL`/`PORT`/`MAIL_HOST` etc. (complétés au 2.1) et dit que l'e-mail de notification est
  optionnel (exact).
- `CAHIER_DES_CHARGES_BACKEND.md` est **périmé** sur ces points : il demande une base **PostgreSQL** (le code utilise
  MySQL) ; il évoque une intégration Supabase et l'inscription par code OTP et la connexion Google (aucune de ces fonctions
  n'existe dans l'API) ; il prévoit un endpoint d'envoi de fichiers (inexistant) ; il ne connaît pas le CRM (contacts,
  demandes, newsletter admin), les rôles `editor`/`sales_manager`/`collaborator`/`viewer` ni le journal d'audit. Le
  considérer comme un document historique. `CAHIER_DES_CHARGES_BACKEND_LARAVEL.md` concerne une pile (Laravel) qui n'est
  pas celle du dépôt.

## 12. Liste des décisions à prendre (PAR LE PROPRIÉTAIRE)

1. Hébergeur du site statique et de l'API, domaine(s) final(aux), et vérification que site et API sont sur le même « site ».
2. Méthode de démarrage et de supervision du processus API ; reverse proxy et valeur de `TRUST_PROXY`.
3. Certificats HTTPS et pare-feu.
4. Hébergement de MySQL (même machine, service géré) et chiffrement du lien vers la base.
5. Fournisseur SMTP et fournisseur DNS ; adresse d'expédition ; adresse `NOTIFY_EMAIL`.
6. Fréquence, rétention, stockage et chiffrement des sauvegardes ; qui teste la restauration et quand.
7. Fréquence de rotation de `JWT_SECRET` et des autres secrets ; qui les détient.
8. Durées de conservation des données personnelles ; procédure d'effacement ; responsable du traitement ; contenu final des mentions légales ; utilisation de Google Fonts ; bandeau cookies si nécessaire.
9. Double opt-in de la newsletter (confirmation par lien) avant tout envoi : décision produit non prise, non implémenté.
10. Rapatriement des images hébergées sur `centre.inaref.com`.
11. Supervision / alertes de disponibilité (`/up` teste la base mais ne suffit pas à alerter, voir 3.8).
12. Qui reçoit les comptes `admin` et quels rôles pour les autres personnes.
