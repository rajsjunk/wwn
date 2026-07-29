/**
 * Organization member roles — ordered by privilege (highest first).
 *
 * Hierarchy (platform → organization):
 *   Platform Owner  → users.is_platform_owner (not an org role)
 *   Organization
 *     └── Owner → Manager → Trainer → Receptionist → Client
 */
export const ORGANIZATION_ROLES = [
  "owner",
  "manager",
  "trainer",
  "receptionist",
  "client",
] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

/** Non-client roles inside an organization workspace. */
export const STAFF_ROLES = ["owner", "manager", "trainer", "receptionist"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ORGANIZATION_TYPES = ["trainer", "gym", "studio"] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const INVITATION_STATUSES = ["pending", "accepted", "revoked", "expired"] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

/** Human-readable labels for UI and docs. */
export const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "Owner",
  manager: "Manager",
  trainer: "Trainer",
  receptionist: "Receptionist",
  client: "Client",
};

const ROLE_RANK: Record<OrganizationRole, number> = {
  owner: 5,
  manager: 4,
  trainer: 3,
  receptionist: 2,
  client: 1,
};

export function hasMinimumRole(
  memberRole: OrganizationRole,
  requiredRole: OrganizationRole,
): boolean {
  return ROLE_RANK[memberRole] >= ROLE_RANK[requiredRole];
}

export function isStaffRole(role: OrganizationRole): role is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(role);
}

/** Managers and owners may invite staff; receptionists may invite clients only. */
export function canInviteRole(
  inviterRole: OrganizationRole,
  targetRole: OrganizationRole,
): boolean {
  if (!hasMinimumRole(inviterRole, "receptionist")) {
    return false;
  }

  if (inviterRole === "receptionist") {
    return targetRole === "client";
  }

  if (inviterRole === "trainer") {
    return false;
  }

  if (inviterRole === "manager") {
    return targetRole !== "owner";
  }

  return true; // owner can invite any org role
}
