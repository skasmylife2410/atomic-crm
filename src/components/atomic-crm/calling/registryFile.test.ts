import { describe, expect, it } from "vitest";

import { mergeScans, scanRegistryFile } from "./registryFile";
import { planScrub, scrubSummary, wantedNumbers } from "./registryScrub";

const fileOf = (lines: string[]) => new Blob([lines.join("\n") + "\n"]);

describe("scanRegistryFile", () => {
  it("finds the wanted numbers in the area-code-comma-number form", async () => {
    // Arrange
    const file = fileOf(["773,5551234", "773,5559999", "312,5550000"]);
    const wanted = new Set(["7735551234", "3125551111"]);

    // Act
    const scan = await scanRegistryFile(file, wanted);

    // Assert
    expect([...scan.listed]).toEqual(["7735551234"]);
    expect([...scan.areaCodes].sort()).toEqual(["312", "773"]);
    expect(scan.count).toBe(3);
  });

  it("reads plain ten-digit lines and skips headers and blanks", async () => {
    const file = fileOf(["PHONE", "", "7735551234\r", "not a number"]);

    const scan = await scanRegistryFile(file, new Set(["7735551234"]));

    expect([...scan.listed]).toEqual(["7735551234"]);
    expect(scan.count).toBe(1);
  });

  it("applies a change list's deletions and never treats it as full coverage", async () => {
    const file = fileOf([
      "773,5551234,20261204,A",
      "773,5551234,20261205,D",
      "773,5559999,20261205,A",
    ]);

    const scan = await scanRegistryFile(
      file,
      new Set(["7735551234", "7735559999"]),
    );

    expect([...scan.listed]).toEqual(["7735559999"]);
    expect(scan.areaCodes.size).toBe(0);
  });

  it("keeps a number that a chunk boundary splits in two", async () => {
    // Arrange: a file bigger than one read, so lines cross chunk edges.
    const lines = Array.from(
      { length: 50_000 },
      (_, i) => `773,${String(5_000_000 + i).padStart(7, "0")}`,
    );
    const wanted = new Set(["7735049999"]);

    // Act
    const scan = await scanRegistryFile(fileOf(lines), wanted);

    // Assert
    expect([...scan.listed]).toEqual(["7735049999"]);
    expect(scan.count).toBe(50_000);
  });
});

describe("planScrub", () => {
  const companies = [
    { id: 1, phone_number: "(773) 555-1234" },
    { id: 2, phone_number: "773-555-0000" },
    { id: 3, phone_number: "708-555-0000" },
    { id: 4, phone_number: "" },
  ];

  it("marks listed numbers, clears the rest of a covered area code, skips the others", async () => {
    // Arrange
    const scan = mergeScans([
      await scanRegistryFile(fileOf(["773,5551234"]), wantedNumbers(companies)),
    ]);

    // Act
    const plan = planScrub(companies, scan, "2026-12-04T15:00:00.000Z");

    // Assert
    expect(plan.listedIds).toEqual([1]);
    expect(plan.clearIds).toEqual([2]);
    expect(plan.skipped).toBe(1);
  });
});

describe("scrubSummary", () => {
  it("counts numbers, checks and hits, and keeps the latest check date", () => {
    const summary = scrubSummary([
      {
        phone_number: "7735551234",
        on_dnc_registry: true,
        dnc_checked_at: "2026-12-01T00:00:00.000Z",
      },
      {
        phone_number: "7735550000",
        on_dnc_registry: false,
        dnc_checked_at: "2026-12-04T00:00:00.000Z",
      },
      { phone_number: "7085550000", on_dnc_registry: null },
      { phone_number: "" },
    ]);

    expect(summary).toEqual({
      withNumber: 3,
      checked: 2,
      listed: 1,
      unchecked: 1,
      lastCheckedAt: "2026-12-04T00:00:00.000Z",
    });
  });
});
