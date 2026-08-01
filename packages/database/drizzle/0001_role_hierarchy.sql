-- Role hierarchy migration: admin → manager, staff → receptionist
-- Adds platform owner flag on users

ALTER TYPE "organization_role" RENAME VALUE 'admin' TO 'manager';
ALTER TYPE "organization_role" RENAME VALUE 'staff' TO 'receptionist';

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "is_platform_owner" boolean DEFAULT false NOT NULL;

CREATE INDEX IF NOT EXISTS "users_platform_owner_idx" ON "users" ("is_platform_owner") WHERE "is_platform_owner" = true;
