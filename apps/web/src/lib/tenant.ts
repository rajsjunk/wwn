import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import {
  type OrganizationRole,
  type TenantContext,
  TenantContextError,
  organizationMembers,
  organizations,
  sessions,
  getDb,
  requireRole,
} from "@wwn/database";
import { getAuth } from "./auth";

export { TenantContextError, requireRole };

export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

/**
 * Resolves the active organization for the current request.
 * Every API route that touches tenant data MUST call this (or requireTenantContext).
 */
export async function requireTenantContext(): Promise<TenantContext> {
  const session = await getSession();
  if (!session?.user) {
    throw new TenantContextError("Authentication required");
  }

  const db = getDb();
  const [row] = await db
    .select({
      organizationId: sessions.activeOrganizationId,
    })
    .from(sessions)
    .where(eq(sessions.token, session.session.token))
    .limit(1);

  const organizationId = row?.organizationId;
  if (!organizationId) {
    throw new TenantContextError("No active organization. Select or create a workspace.");
  }

  const [membership] = await db
    .select({
      role: organizationMembers.role,
      orgActive: organizations.isActive,
    })
    .from(organizationMembers)
    .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
    .where(
      and(
        eq(organizationMembers.organizationId, organizationId),
        eq(organizationMembers.userId, session.user.id),
      ),
    )
    .limit(1);

  if (!membership) {
    throw new TenantContextError("You are not a member of this organization");
  }

  if (!membership.orgActive) {
    throw new TenantContextError("This organization is inactive");
  }

  return {
    organizationId,
    userId: session.user.id,
    role: membership.role as OrganizationRole,
  };
}

export async function getOptionalTenantContext(): Promise<TenantContext | null> {
  try {
    return await requireTenantContext();
  } catch (error) {
    if (error instanceof TenantContextError) {
      return null;
    }
    throw error;
  }
}
