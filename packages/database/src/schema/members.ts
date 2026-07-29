import { sql } from "drizzle-orm";
import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { organizations } from "./organizations";
import { users } from "./auth";
import { INVITATION_STATUSES, ORGANIZATION_ROLES } from "../types";

export const organizationRoleEnum = pgEnum("organization_role", ORGANIZATION_ROLES);
export const invitationStatusEnum = pgEnum("invitation_status", INVITATION_STATUSES);

/**
 * Membership links users to organizations with a role.
 * A user can be staff at one gym and a client at another — roles are per-org.
 */
export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: organizationRoleEnum("role").notNull().default("client"),
    invitedByUserId: uuid("invited_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    orgUserIdx: uniqueIndex("organization_members_org_user_idx").on(
      table.organizationId,
      table.userId,
    ),
    orgIdx: index("organization_members_organization_id_idx").on(table.organizationId),
    userIdx: index("organization_members_user_id_idx").on(table.userId),
    orgRoleIdx: index("organization_members_org_role_idx").on(
      table.organizationId,
      table.role,
    ),
  }),
);

/** Pending invitations for managers, trainers, receptionists, and clients. */
export const organizationInvitations = pgTable(
  "organization_invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    role: organizationRoleEnum("role").notNull().default("client"),
    status: invitationStatusEnum("status").notNull().default("pending"),
    token: text("token").notNull().unique(),
    invitedByUserId: uuid("invited_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    orgIdx: index("organization_invitations_organization_id_idx").on(table.organizationId),
    emailOrgIdx: uniqueIndex("organization_invitations_email_org_pending_idx")
      .on(table.organizationId, table.email)
      .where(sql`status = 'pending'`),
    tokenIdx: uniqueIndex("organization_invitations_token_idx").on(table.token),
  }),
);
