import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  ORGANIZATION_TYPES,
  organizationMembers,
  organizations,
  slugifyOrganizationName,
  getDb,
} from "@wwn/database";
import { jsonError } from "@/lib/api";
import { getSession } from "@/lib/tenant";

const createOrgSchema = z.object({
  name: z.string().min(2).max(120),
  type: z.enum(ORGANIZATION_TYPES).default("trainer"),
  timezone: z.string().default("UTC"),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const db = getDb();
    const rows = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        type: organizations.type,
        role: organizationMembers.role,
        joinedAt: organizationMembers.joinedAt,
      })
      .from(organizationMembers)
      .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
      .where(
        and(
          eq(organizationMembers.userId, session.user.id),
          eq(organizations.isActive, true),
        ),
      );

    return NextResponse.json({ organizations: rows });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = createOrgSchema.parse(await request.json());
    const db = getDb();

    const baseSlug = slugifyOrganizationName(body.name);
    let slug = baseSlug;
    let attempt = 0;

    while (attempt < 5) {
      const [existing] = await db
        .select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.slug, slug))
        .limit(1);

      if (!existing) break;
      attempt += 1;
      slug = `${baseSlug}-${attempt}`;
    }

    const [organization] = await db
      .insert(organizations)
      .values({
        name: body.name,
        slug,
        type: body.type,
        timezone: body.timezone,
      })
      .returning();

    await db.insert(organizationMembers).values({
      organizationId: organization.id,
      userId: session.user.id,
      role: "owner",
    });

    return NextResponse.json({ organization }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    return jsonError(error);
  }
}
