import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@wwn/database";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", database: "disconnected", timestamp: new Date().toISOString() },
      { status: 503 },
    );
  }
}
