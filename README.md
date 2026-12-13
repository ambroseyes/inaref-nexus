# INAREF Nexus

Application INAREF : frontend Vite/React (à la racine) et API Express/Prisma/MySQL (dossier `backend/`).
Le cahier des charges du backend est dans `CAHIER_DES_CHARGES_BACKEND.md`.
Pour déployer et exploiter l'application : voir [`docs/PRODUCTION.md`](docs/PRODUCTION.md).

## Prérequis

1. Cloner le dépôt.
2. Installer les dépendances : `npm install`.

## Lancer le projet en local

```bash
npm run dev
```

Ouvre l'URL locale affichée par Vite.

## Backend

API Express (TypeScript) + Prisma + MySQL, dans `backend/`. Le frontend l'appelle via `src/lib/apiClient.js`
(URL dans `VITE_API_URL`) ; l'authentification admin passe par un cookie `httpOnly`
(`src/lib/authApi.js`, `src/lib/AuthContext.jsx`).

```bash
cd backend && npm install
npx prisma migrate deploy   # base MySQL (DATABASE_URL dans backend/.env, lue par prisma.config.ts)
npm run dev                 # API en développement
npm test                    # tests (base MySQL de test : backend/.env.test)
```

## Scripts disponibles

- `npm run dev` — serveur de développement.
- `npm run build` — build de production.
- `npm run lint` / `npm run lint:fix` — vérification/correction du lint.
- `npm run typecheck` — vérification des types.
- `npm run preview` — prévisualisation du build de production.

## Configuration de sécurité du backend (`backend/.env`)

| Variable | Rôle |
|---|---|
| `JWT_SECRET` | Au moins 32 caractères aléatoires. Jamais dans git. |
| `JWT_EXPIRES_IN` | Durée de la session (défaut `12h`). Le cookie a la même durée. |
| `TRUST_PROXY` | Nombre exact de reverse proxys devant l'API (défaut `0`). À régler en production : trop bas, toutes les requêtes partagent la même IP et les limites de débit bloquent tout le monde ; trop haut, `X-Forwarded-For` devient falsifiable. |
| `MAIL_DRIVER` | `smtp` obligatoire en production (le pilote `log` écrit les liens de réinitialisation dans les journaux ; le démarrage est refusé sinon). |
| `NOTIFY_EMAIL` | (optionnel) adresse qui reçoit un email à chaque demande entrante (contact, rendez-vous, newsletter). Vide = aucun email; la demande est de toute façon enregistrée en base et visible dans le back-office. |
| `DEBUG_ERRORS` | `true` pour renvoyer le message brut des erreurs 500 dans la réponse HTTP (diagnostic ponctuel). Défaut `false` : le client reçoit « Erreur interne. » et le détail reste dans les journaux. Sans effet en production. |

Mots de passe administrateur : 12 caractères minimum.
