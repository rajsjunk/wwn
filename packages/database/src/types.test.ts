import { describe, expect, it } from "vitest";
import { hasMinimumRole, isStaffRole } from "./types";

describe("organization roles", () => {
  it("ranks roles correctly", () => {
    expect(hasMinimumRole("owner", "admin")).toBe(true);
    expect(hasMinimumRole("admin", "owner")).toBe(false);
    expect(hasMinimumRole("trainer", "staff")).toBe(true);
    expect(hasMinimumRole("client", "staff")).toBe(false);
  });

  it("identifies staff roles", () => {
    expect(isStaffRole("trainer")).toBe(true);
    expect(isStaffRole("client")).toBe(false);
  });
});
