# Multi-Tenant Architecture

## Overview

WWN is a **multi-tenant SaaS** platform where each fitness business (trainer, gym, studio) operates in an isolated **organization** workspace. The design targets thousands of tenants with strict data isolation.

## Tenant Model

```
Platform Owner          ← users.is_platform_owner (above all orgs)
    ↓
Organization            ← tenant root (gym / studio / trainer business)
    ↓
Owner → Manager → Trainer → Receptionist → Client
```

```
Organization (tenant root)
├── OrganizationMember (user + role)
├── OrganizationInvitation
├── ClientProfile
└── [future] Workouts, Programs, Appointments, ...
    └── ALL include organization_id
```

### Roles (per organization)

| Role | Description |
|------|-------------|
| `owner` | Created the business; full control within the org |
| `manager` | Manage trainers, receptionists, clients, and settings |
| `trainer` | Manage assigned clients |
| `receptionist` | Front-desk access; can invite clients |
| `client` | End user being trained |

**Platform Owner** (`users.is_platform_owner`) sits above all organizations and manages the SaaS platform itself.

A single user can belong to **multiple organizations** with different roles (e.g. trainer at Gym A, client at Studio B).

## Isolation Layers

### 1. Application layer

- `requireTenantContext()` resolves `organizationId` from session + membership
- `forOrganization(table, orgId)` adds mandatory `WHERE organization_id = ?`
- `requireRole(ctx, minimumRole)` enforces RBAC

### 2. Session context

`sessions.active_organization_id` stores the user's current workspace. Switching orgs updates this field — all subsequent API calls use the new tenant.

### 3. Database layer (defense in depth)

PostgreSQL **Row Level Security** policies on tenant tables filter by `app.current_organization_id` session variable. Application code sets this via `setTenantRlsSql()` at transaction start.

### 4. Schema conventions

Every new tenant table MUST:

1. Include `organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE`
2. Index `organization_id` (and composite indexes as needed)
3. Add RLS policy in `packages/database/sql/rls.sql`

## Scaling Path

| Scale | Approach |
|-------|----------|
| 0–1k orgs | Single PostgreSQL instance, connection pooling |
| 1k–10k | Read replicas, PgBouncer, Redis sessions |
| 10k+ | Consider org-based sharding or Citus for hot tables |

## Comparison to fitness platforms

| Feature | WWN (foundation) | Trainerize / Mindbody |
|---------|------------------|----------------------|
| Org workspaces | ✅ | ✅ |
| Staff + client roles | ✅ | ✅ |
| Programs / workouts | 🔜 | ✅ |
| Scheduling / billing | 🔜 | ✅ |
| Mobile apps | 🔜 | ✅ |

This repository provides the **multi-tenant foundation**. Domain features build on top with the same `organization_id` pattern.
