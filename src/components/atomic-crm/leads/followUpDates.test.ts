import { describe, expect, it } from "vitest";

import { DUE_PRESETS, describeDue, toLocalInputValue } from "./followUpDates";

const now = new Date(2026, 11, 3, 16, 30); // Thu Dec 3 2026, 4:30 PM local

describe("DUE_PRESETS", () => {
  it("sets 'Tomorrow' to 10 AM the next day", () => {
    const tomorrow = DUE_PRESETS.find((p) => p.label === "Tomorrow")!.at(now);
    expect(toLocalInputValue(tomorrow)).toBe("2026-12-04T10:00");
  });

  it("sets 'In 2 hours' two hours from now", () => {
    const soon = DUE_PRESETS.find((p) => p.label === "In 2 hours")!.at(now);
    expect(toLocalInputValue(soon)).toBe("2026-12-03T18:30");
  });
});

describe("describeDue", () => {
  it("says Today, Tomorrow or the weekday", () => {
    expect(describeDue(new Date(2026, 11, 3, 18, 0), now)).toMatch(/^Today /);
    expect(describeDue(new Date(2026, 11, 4, 10, 0), now)).toMatch(
      /^Tomorrow 10:00/,
    );
    expect(describeDue(new Date(2026, 11, 8, 10, 0), now)).toMatch(
      /^Tue, Dec 8/,
    );
  });

  it("flags a follow-up whose time has passed as overdue", () => {
    expect(describeDue(new Date(2026, 11, 2, 10, 0), now)).toMatch(/^Overdue/);
  });
});
