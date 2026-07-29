import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = ReturnType<typeof createDb>;

let client: ReturnType<typeof postgres> | null = null;
let db: Database | null = null;

export function createDb(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is required");
  }

  const pgClient = postgres(connectionString, {
    max: 10,
    prepare: false,
  });

  return drizzle(pgClient, { schema });
}

/** Singleton database client for the application runtime. */
export function getDb(): Database {
  if (!db) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is required");
    }
    client = postgres(process.env.DATABASE_URL, { max: 10, prepare: false });
    db = drizzle(client, { schema });
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.end();
    client = null;
    db = null;
  }
}

export * from "./schema";
export * from "./types";
export * from "./tenant";
