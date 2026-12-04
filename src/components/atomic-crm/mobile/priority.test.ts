import { describe, expect, it } from "vitest";

import { byPriorityThenName, priorityOf, summaryOf } from "./priority";

const company = (name: string, description: string) => ({ name, description });

describe("prospect priority", () => {
  it("reads the priority from the first word of the description", () => {
    expect(priorityOf(company("A", "Hot · No site found · 4.7★"))).toBe("Hot");
    expect(priorityOf(company("B", "Warm · Unclear – verify"))).toBe("Warm");
  });

  it("accepts the shown words too, so High means Hot and Medium means Warm", () => {
    expect(priorityOf(company("E", "High · No site found"))).toBe("Hot");
    expect(priorityOf(company("F", "Medium · Unclear"))).toBe("Warm");
    expect(summaryOf(company("E", "High · No site found"))).toBe(
      "No site found",
    );
  });

  it("treats anything else as unrated", () => {
    expect(priorityOf(company("C", "Great bakery"))).toBe("Unrated");
    expect(priorityOf(company("D", ""))).toBe("Unrated");
  });

  it("sorts hot prospects first, then by name", () => {
    const list = [
      company("Zeta", "Warm · x"),
      company("Beta", "Hot · x"),
      company("Alpha", "Hot · x"),
      company("Gamma", "no priority"),
    ];
    expect([...list].sort(byPriorityThenName).map((c) => c.name)).toEqual([
      "Alpha",
      "Beta",
      "Zeta",
      "Gamma",
    ]);
  });

  it("keeps the research summary without the priority word", () => {
    expect(
      summaryOf(
        company(
          "A",
          "Hot · No site found · 4.7★ (661 Google reviews)\n\nNotes",
        ),
      ),
    ).toBe("No site found · 4.7★ (661 Google reviews)");
  });
});
