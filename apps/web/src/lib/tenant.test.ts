import { describe, expect, it } from "vitest";
import { TenantContextError, forOrganization } from "@wwn/database";
import { clientProfiles } from "@wwn/database/schema";

describe("tenant helpers", () => {
  it("requires organization id for scoped queries", () => {
    expect(() => forOrganization(clientProfiles, "")).toThrow(TenantContextError);
  });

  it("builds organization filter", () => {
    const sql = forOrganization(clientProfiles, "00000000-0000-4000-8000-000000000001");
    expect(sql).toBeTruthy();
  });
});
