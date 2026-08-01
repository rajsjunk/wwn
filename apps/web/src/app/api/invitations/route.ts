import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  ORGANIZATION_ROLES,
  canInviteRole,
  organizationInvitations,
  getDb,
  requireRole,
} from "@wwn/database";
import { jsonError } from "@/lib/api";
import { requireTenantContext } from "@/lib/tenant";

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(ORGANIZATION_ROLES).default("client"),
});

export async function GET() {
  try {
    const ctx = await requireTenantContext();
    requireRole(ctx, "receptionist");

    const db = getDb();
    const invitations = await db
      .select({
        id: organizationInvitations.id,
        email: organizationInvitations.email,
        role: organizationInvitations.role,
        status: organizationInvitations.status,
        expiresAt: organizationInvitations.expiresAt,
        createdAt: organizationInvitations.createdAt,
      })
      .from(organizationInvitations)
      .where(eq(organizationInvitations.organizationId, ctx.organizationId));

    return NextResponse.json({ invitations });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await requireTenantContext();
    requireRole(ctx, "receptionist");

    const body = inviteSchema.parse(await request.json());

    if (!canInviteRole(ctx.role, body.role)) {
      return NextResponse.json(
        { error: `Your role (${ctx.role}) cannot invite a ${body.role}` },
        { status: 403 },
      );
    }

    const db = getDb();

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const [invitation] = await db
      .insert(organizationInvitations)
      .values({
        organizationId: ctx.organizationId,
        email: body.email.toLowerCase(),
        role: body.role,
        token,
        invitedByUserId: ctx.userId,
        expiresAt,
      })
      .returning({
        id: organizationInvitations.id,
        email: organizationInvitations.email,
        role: organizationInvitations.role,
        expiresAt: organizationInvitations.expiresAt,
      });

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    return jsonError(error);
  }
}
