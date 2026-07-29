# AGENTS.md

## Project Context

This is the INAREF Nexus frontend (Vite/React). Treat it as user-owned application code, keep
changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup.

The project previously ran on the Base44 platform; that integration has been removed. Only
`base44/entities/*.jsonc` remains, kept as documentation of the existing data schemas. The
backend (auth + data API) is being rewritten from scratch — look for `// TODO` markers in
`src/lib/AuthContext.jsx`, `src/lib/supabaseApi.js`, and the pages/components that consume data,
these are the seams where the new backend needs to be wired in.

## Key Files

- `src/`: frontend application source.
- `src/lib/supabaseApi.js`: frontend data API, currently a TODO stub awaiting the new backend.
- `src/lib/AuthContext.jsx`: auth context, currently a TODO stub awaiting the new backend.
- `base44/entities/*.jsonc`: reference documentation for the data schemas used across the app.

## Working Notes

- Run the relevant checks from `package.json` before finishing code changes.
