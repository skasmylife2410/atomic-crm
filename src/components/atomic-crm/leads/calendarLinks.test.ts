import { describe, expect, it } from "vitest";

import { googleCalendarUrl, icsContent, toUtcStamp } from "./calendarLinks";

const event = {
  title: "Visit: Sexy Nails Salon",
  details: "Bring the demo, ask for the owner",
  location: "5903 S Archer Ave, Chicago, IL",
  start: new Date("2026-12-05T16:00:00Z"),
};

describe("toUtcStamp", () => {
  it("formats a date as a compact UTC calendar stamp", () => {
    expect(toUtcStamp(new Date("2026-12-05T16:00:00.000Z"))).toBe(
      "20261205T160000Z",
    );
  });
});

describe("googleCalendarUrl", () => {
  it("prefills title, a 30 minute slot, details and location", () => {
    const url = new URL(googleCalendarUrl(event));
    expect(url.hostname).toBe("calendar.google.com");
    expect(url.searchParams.get("text")).toBe("Visit: Sexy Nails Salon");
    expect(url.searchParams.get("dates")).toBe(
      "20261205T160000Z/20261205T163000Z",
    );
    expect(url.searchParams.get("location")).toBe(event.location);
  });
});

describe("icsContent", () => {
  it("includes the event times and a reminder 15 minutes before", () => {
    const ics = icsContent(event, "task-7@killerdesign");
    expect(ics).toContain("DTSTART:20261205T160000Z");
    expect(ics).toContain("DTEND:20261205T163000Z");
    expect(ics).toContain("TRIGGER:-PT15M");
    expect(ics).toContain("UID:task-7@killerdesign");
  });

  it("escapes commas and semicolons so calendars read the text whole", () => {
    const ics = icsContent(
      { ...event, title: "Call back; bring prices, menu" },
      "x",
    );
    expect(ics).toContain("SUMMARY:Call back\\; bring prices\\, menu");
  });
});
