import { SQL, and, eq, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { OrganizationRole } from "./types";
import { hasMinimumRole } from "./types";

export class TenantContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TenantContextError";
  }
}

export interface TenantContext {
  organizationId: string;
  userId: string;
  role: OrganizationRole;
}

/**
 * Enforces that every tenant-scoped query includes organization_id.
 * Use in repository/service layers — never fetch tenant data without this filter.
 */
export function forOrganization<T extends { organizationId: PgColumn }>(
  table: T,
  organizationId: string,
): SQL {
  if (!organizationId) {
    throw new TenantContextError("organizationId is required for tenant-scoped queries");
  }
  return eq(table.organizationId, organizationId);
}

export function tenantWhere<T extends { organizationId: PgColumn }>(
  table: T,
  ctx: TenantContext,
  ...conditions: SQL[]
): SQL {
  return and(forOrganization(table, ctx.organizationId), ...conditions)!;
}

export function requireRole(ctx: TenantContext, minimumRole: OrganizationRole): void {
  if (!hasMinimumRole(ctx.role, minimumRole)) {
    throw new TenantContextError(
      `Insufficient permissions: requires ${minimumRole}, has ${ctx.role}`,
    );
  }
}

/**
 * Sets the PostgreSQL session variable used by Row Level Security policies.
 * Call at the start of each request/transaction when using RLS.
 */
export function setTenantRlsSql(organizationId: string, userId: string) {
  return sql`
    SELECT set_config('app.current_organization_id', ${organizationId}, true);
    SELECT set_config('app.current_user_id', ${userId}, true);
  `;
}

/** Slugify business name for unique organization URLs. */
export function slugifyOrganizationName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}
