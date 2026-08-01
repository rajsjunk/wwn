# WWN — Multi-Tenant Fitness Business Platform

WWN is a production-oriented SaaS platform for fitness businesses (trainers, gyms, studios). Each business operates in a fully isolated **organization** workspace — similar to Trainerize, Mindbody, or Zen Planner.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  apps/web (Next.js 15)                                      │
│  ├── Auth (Better Auth)                                     │
│  ├── Tenant middleware + requireTenantContext()             │
│  └── API routes (organization-scoped)                       │
├─────────────────────────────────────────────────────────────┤
│  packages/database (Drizzle + PostgreSQL)                   │
│  ├── organizations (tenant root)                          │
│  ├── organization_members (roles per org)                   │
│  ├── organization_invitations                             │
│  └── client_profiles (+ all future tables use org_id)       │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL 16 + Row Level Security (defense in depth)      │
└─────────────────────────────────────────────────────────────┘
```

### Multi-tenancy model

| Principle | Implementation |
|-----------|----------------|
| **Tenant root** | Every business is an `organizations` row |
| **Isolation** | All tenant tables include `organization_id` (indexed) |
| **Access control** | Roles: `owner`, `manager`, `trainer`, `receptionist`, `client` (+ platform owner) |
| **Session context** | Active org stored on `sessions.active_organization_id` |
| **Query enforcement** | `forOrganization()` helper + `requireTenantContext()` in APIs |
| **Database RLS** | PostgreSQL policies as a safety net |

### Adding new domain tables

Every new table **must** include `organization_id`:

```typescript
export const workouts = pgTable("workouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  // ...
}, (table) => ({
  orgIdx: index("workouts_organization_id_idx").on(table.organizationId),
}));
```

## Quick start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker (for PostgreSQL + Redis)

### Setup

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to production

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for step-by-step instructions (Vercel + Neon recommended).

Quick summary:
1. Create a Neon PostgreSQL database
2. Import the repo in Vercel with **Root Directory** = `apps/web`
3. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`
4. Deploy and open your `*.vercel.app` URL in Safari

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development |
| `pnpm build` | Production build |
| `pnpm test` | Run tests |
| `pnpm db:generate` | Generate Drizzle migrations |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Open Drizzle Studio |

## API overview

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/*` | Authentication (Better Auth) |
| `GET/POST /api/organizations` | List / create organizations |
| `POST /api/organizations/switch` | Set active organization on session |
| `GET/POST /api/invitations` | List / create invitations (tenant-scoped) |
| `GET /api/clients` | List client profiles (tenant-scoped) |

## Scaling considerations

- **Indexes**: `organization_id` indexed on every tenant table
- **Connection pooling**: Postgres client `max: 10` per instance (use PgBouncer in production)
- **Horizontal scaling**: Stateless Next.js instances; tenant context from session
- **Future**: Read replicas per region, org-based sharding at 10k+ tenants if needed

## License

Private — all rights reserved.
