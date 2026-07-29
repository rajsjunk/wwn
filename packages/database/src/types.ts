/**
 * Organization member roles for fitness businesses.
 * Ordered by privilege (highest first for comparison helpers).
 */
export const ORGANIZATION_ROLES = [
  "owner",
  "admin",
  "trainer",
  "staff",
  "client",
] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

/** Roles that can manage the business (non-client staff). */
export const STAFF_ROLES = ["owner", "admin", "trainer", "staff"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ORGANIZATION_TYPES = ["trainer", "gym", "studio"] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const INVITATION_STATUSES = ["pending", "accepted", "revoked", "expired"] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

const ROLE_RANK: Record<OrganizationRole, number> = {
  owner: 5,
  admin: 4,
  trainer: 3,
  staff: 2,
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
