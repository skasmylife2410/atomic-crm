import { describe, expect, it } from "vitest";

import {
  milesBetweenZips,
  normalizeZip,
  zipsWithin,
  zipsWithinFilter,
} from "./distance";

describe("distance between ZIP codes", () => {
  it("measures neighbouring Chicago ZIPs within a mile or two of the real distance", () => {
    // 60638 (Garfield Ridge) to 60453 (Oak Lawn) is about 5 miles by road.
    expect(milesBetweenZips("60638", "60453")).toBeGreaterThan(3);
    expect(milesBetweenZips("60638", "60453")).toBeLessThan(6);
    expect(milesBetweenZips("60638", "60638")).toBe(0);
  });

  it("reads ZIP+4 and padded values, and gives up on unknown ones", () => {
    expect(normalizeZip(" 60638-1234 ")).toBe("60638");
    expect(normalizeZip("ABC")).toBeUndefined();
    expect(milesBetweenZips("60638", "10001")).toBeUndefined();
    expect(milesBetweenZips("60638", null)).toBeUndefined();
  });

  it("lists the ZIPs inside a radius, nearest ones included and far ones out", () => {
    const within5 = zipsWithin(5, "60638");
    expect(within5).toContain("60638");
    expect(within5).toContain("60632");
    expect(within5).not.toContain("60611"); // downtown, about 10 miles
    expect(zipsWithin(20, "60638").length).toBeGreaterThan(within5.length);
    expect(zipsWithinFilter(2, "60638")).toMatch(/^\(\d{5}(,\d{5})*\)$/);
  });
});
