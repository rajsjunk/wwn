import { NextResponse } from "next/server";
import {
  clientProfiles,
  forOrganization,
  getDb,
  requireRole,
} from "@wwn/database";
import { jsonError } from "@/lib/api";
import { requireTenantContext } from "@/lib/tenant";

/** Tenant-scoped client list — demonstrates organization_id filtering on every query. */
export async function GET() {
  try {
    const ctx = await requireTenantContext();
    requireRole(ctx, "receptionist");

    const db = getDb();
    const clients = await db
      .select({
        id: clientProfiles.id,
        userId: clientProfiles.userId,
        assignedTrainerId: clientProfiles.assignedTrainerId,
        notes: clientProfiles.notes,
        createdAt: clientProfiles.createdAt,
      })
      .from(clientProfiles)
      .where(forOrganization(clientProfiles, ctx.organizationId));

    return NextResponse.json({ clients });
  } catch (error) {
    return jsonError(error);
  }
}
