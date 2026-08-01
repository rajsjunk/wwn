import { NextResponse } from "next/server";
import { TenantContextError, PlatformAccessError } from "@wwn/database";

export function jsonError(error: unknown, fallbackStatus = 500) {
  if (error instanceof TenantContextError) {
    const status = error.message.includes("Authentication") ? 401 : 403;
    return NextResponse.json({ error: error.message }, { status });
  }

  if (error instanceof PlatformAccessError) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }

  if (error instanceof Error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: fallbackStatus });
  }

  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
