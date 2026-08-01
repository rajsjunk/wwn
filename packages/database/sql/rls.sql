-- Row Level Security policies for defense-in-depth tenant isolation.
-- Application code MUST still filter by organization_id; RLS is a safety net.

-- Session variables (set per request via set_config):
--   app.current_organization_id
--   app.current_user_id

CREATE OR REPLACE FUNCTION app_current_organization_id() RETURNS uuid AS $$
  SELECT NULLIF(current_setting('app.current_organization_id', true), '')::uuid;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS uuid AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
$$ LANGUAGE sql STABLE;

-- Enable RLS on tenant-scoped tables (idempotent via DO blocks in migrations).
-- This file is applied on first postgres container start for local dev.

DO $$ BEGIN
  ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE organization_invitations ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE client_profiles ENABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

-- organization_members: users see only rows in their active organization
DO $$ BEGIN
  CREATE POLICY organization_members_tenant_isolation ON organization_members
    FOR ALL
    USING (organization_id = app_current_organization_id())
    WITH CHECK (organization_id = app_current_organization_id());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- organization_invitations: scoped to active organization
DO $$ BEGIN
  CREATE POLICY organization_invitations_tenant_isolation ON organization_invitations
    FOR ALL
    USING (organization_id = app_current_organization_id())
    WITH CHECK (organization_id = app_current_organization_id());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- client_profiles: scoped to active organization
DO $$ BEGIN
  CREATE POLICY client_profiles_tenant_isolation ON client_profiles
    FOR ALL
    USING (organization_id = app_current_organization_id())
    WITH CHECK (organization_id = app_current_organization_id());
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
