# AGENTS.md

## Project Context

This is the INAREF Nexus frontend (Vite/React). Treat it as user-owned application code, keep
changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup.

The frontend (Vite/React, repo root) talks to an Express/Prisma/MySQL API in `backend/`. Backend
specification: `CAHIER_DES_CHARGES_BACKEND.md`.

## Key Files

- `src/`: frontend application source.
- `src/lib/api.js`, `src/lib/apiClient.js`: frontend data API (base URL from `VITE_API_URL`).
- `src/lib/authApi.js`, `src/lib/AuthContext.jsx`: admin authentication (httpOnly cookie).
- `backend/`: Express + Prisma + MySQL API (`npm test` needs a MySQL test database, see `backend/.env.test`).

## Working Notes

- Run the relevant checks from `package.json` before finishing code changes.
