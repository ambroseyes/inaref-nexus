# INAREF Nexus

Frontend Vite/React de l'application INAREF. Le backend est en cours de réécriture (voir
`base44/entities/*.jsonc` pour la documentation des schémas de données existants).

## Prérequis

1. Cloner le dépôt.
2. Installer les dépendances : `npm install`.

## Lancer le projet en local

```bash
npm run dev
```

Ouvre l'URL locale affichée par Vite.

## Backend

L'authentification et les appels de données (`src/lib/AuthContext.jsx`, `src/lib/supabaseApi.js`,
et les pages qui consomment ces données) sont actuellement des points d'ancrage (`// TODO`) en
attente d'un backend à écrire/brancher.

## Scripts disponibles

- `npm run dev` — serveur de développement.
- `npm run build` — build de production.
- `npm run lint` / `npm run lint:fix` — vérification/correction du lint.
- `npm run typecheck` — vérification des types.
- `npm run preview` — prévisualisation du build de production.
