import { describe, expect, it } from "vitest";
import { canInviteRole, hasMinimumRole, isStaffRole } from "./types";

describe("organization roles", () => {
  it("ranks roles in hierarchy order", () => {
    expect(hasMinimumRole("owner", "manager")).toBe(true);
    expect(hasMinimumRole("manager", "owner")).toBe(false);
    expect(hasMinimumRole("trainer", "receptionist")).toBe(true);
    expect(hasMinimumRole("client", "receptionist")).toBe(false);
  });

  it("identifies staff roles", () => {
    expect(isStaffRole("trainer")).toBe(true);
    expect(isStaffRole("receptionist")).toBe(true);
    expect(isStaffRole("client")).toBe(false);
  });

  it("enforces invite permissions by role", () => {
    expect(canInviteRole("owner", "manager")).toBe(true);
    expect(canInviteRole("manager", "owner")).toBe(false);
    expect(canInviteRole("receptionist", "client")).toBe(true);
    expect(canInviteRole("receptionist", "trainer")).toBe(false);
    expect(canInviteRole("trainer", "client")).toBe(false);
  });
});
