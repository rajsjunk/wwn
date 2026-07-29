import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { users } from "./schema/auth";

export class PlatformAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlatformAccessError";
  }
}

/** Returns true when the user is a platform-level owner (above all organizations). */
export async function isPlatformOwner(userId: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ isPlatformOwner: users.isPlatformOwner })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return row?.isPlatformOwner ?? false;
}

export async function requirePlatformOwner(userId: string): Promise<void> {
  if (!(await isPlatformOwner(userId))) {
    throw new PlatformAccessError("Platform owner access required");
  }
}
