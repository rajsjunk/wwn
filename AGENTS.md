# AGENTS.md

Guidance for AI agents working in the WWN repository.

## Project

**WWN** is a multi-tenant SaaS platform for fitness businesses (trainers, gyms, studios). Every business is an **organization** with isolated data. No data is shared between organizations.

## Stack

| Layer | Technology |
|-------|------------|
| Monorepo | pnpm workspaces + Turborepo |
| Web app | Next.js 15 (App Router) in `apps/web` |
| Database | PostgreSQL 16 + Drizzle ORM in `packages/database` |
| Auth | Better Auth in `packages/auth` |
| Cache | Redis (optional, docker-compose) |

## Cursor Cloud specific instructions

### Services (required for full dev)

```bash
docker compose up -d   # PostgreSQL on :5432, Redis on :6379
pnpm dev               # Next.js on :3000 (from repo root)
```

### Production deploy

See `docs/DEPLOYMENT.md`. Vercel: set **Root Directory** to `apps/web`. Required env vars: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`.

Copy `.env.example` to `.env` before first run. `DATABASE_URL` must match docker-compose credentials.

### Install / update

```bash
pnpm install
pnpm db:migrate   # after schema changes: pnpm db:generate first
```

### Lint / test / build

```bash
pnpm lint
pnpm test
pnpm build
```

### Multi-tenancy rules (critical)

1. **Every tenant table** must have `organization_id` referencing `organizations.id`.
2. **Never query tenant data** without `forOrganization(table, organizationId)` or equivalent filter.
3. **API routes** that touch tenant data must call `requireTenantContext()` from `apps/web/src/lib/tenant.ts`.
4. **Role checks** use `requireRole(ctx, minimumRole)` — hierarchy: owner → manager → trainer → receptionist → client.
5. **Platform owner** is `users.is_platform_owner` — use `requirePlatformOwner()` for platform-level routes.
5. Add RLS policies in `packages/database/sql/rls.sql` for new tenant tables.

### Auth cookies

Better Auth uses `better-auth.session_token` (or `__Secure-` prefix in production). Middleware protects `/dashboard/*`.

### Gotchas

- Run `pnpm db:migrate` after pulling schema changes; migrations live in `packages/database/drizzle/`.
- The web app transpiles `@wwn/database` and `@wwn/auth` via `next.config.ts`.
- Signup flow: register user → create organization → switch active org on session.
