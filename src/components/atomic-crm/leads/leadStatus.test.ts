import { describe, expect, it } from "vitest";

import { byLeadStatus, leadStatusOption } from "./leadStatus";

describe("byLeadStatus", () => {
  it("puts green first, then warm, yellow and unrated businesses last", () => {
    const companies = [
      { name: "A", lead_status: null },
      { name: "B", lead_status: "yellow" as const },
      { name: "C", lead_status: "green" as const },
      { name: "D", lead_status: "warm" as const },
    ];
    expect([...companies].sort(byLeadStatus).map((c) => c.name)).toEqual([
      "C",
      "D",
      "B",
      "A",
    ]);
  });
});

describe("leadStatusOption", () => {
  it("returns the label for a status and nothing for an unrated lead", () => {
    expect(leadStatusOption("warm")?.label).toBe("Warm");
    expect(leadStatusOption(null)).toBeUndefined();
  });
});
