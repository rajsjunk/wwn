import { index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { organizations } from "./organizations";
import { users } from "./auth";

/**
 * Client profile within a business workspace.
 * All future domain tables (programs, workouts, appointments) follow this pattern:
 * every row includes organization_id and is indexed for tenant-scoped queries.
 */
export const clientProfiles = pgTable(
  "client_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    assignedTrainerId: uuid("assigned_trainer_id").references(() => users.id, {
      onDelete: "set null",
    }),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    orgIdx: index("client_profiles_organization_id_idx").on(table.organizationId),
    orgUserIdx: uniqueIndex("client_profiles_org_user_idx").on(
      table.organizationId,
      table.userId,
    ),
    trainerIdx: index("client_profiles_assigned_trainer_id_idx").on(
      table.organizationId,
      table.assignedTrainerId,
    ),
  }),
);
