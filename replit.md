# Cyber Learning OS (CLOS)

A mission-control style learning platform for cybersecurity and penetration testing learners following a structured 90-day roadmap.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/clos run dev` — run the frontend (port 25715)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, shadcn/ui, Recharts, Wouter
- API: Express 5 (existing api-server artifact)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — database schema (users, roadmaps, progress)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/clos/src/pages/` — frontend pages
- `artifacts/clos/src/components/` — shared components

## Architecture decisions

- OpenAPI-first: spec is the single source of truth; hooks + Zod schemas generated via Orval
- Dark cybersecurity theme with neon green (#00FF00-ish) + electric cyan accent palette
- Client-side auth via localStorage (demo only) — user ID 1 is the demo user
- All API routes are prefixed with `/api`
- Today's mission always returns Day 1 (adjust `day_number = 1` in `roadmap.ts` GET `/days/today`)

## Product

Users navigate a 90-day cybersecurity roadmap organized into modules → weeks → days → tasks. Each day has a daily mission with tasks (theory/lab/validation/deliverable/review), resources from platforms like TryHackMe and PortSwigger, a timer for time tracking, notes in markdown, and portfolio items. Analytics charts show skill breakdown across 8 cybersecurity domains using a radar chart.

## User preferences

- Demo login: demo@clos.io / password
- Dark theme is always on (cybersecurity aesthetic)

## Gotchas

- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before editing routes or frontend
- The `/days/today` endpoint returns Day 1 — update the logic to use the user's actual current day when adding real auth
- Run `pnpm --filter @workspace/db run push` after any schema changes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
