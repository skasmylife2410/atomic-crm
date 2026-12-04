import type { DataProvider } from "ra-core";
import { describe, expect, it, vi } from "vitest";

import { addCompaniesToPipeline } from "./addToPipeline";

const fakeProvider = (openDeals: { company_id: number; index: number }[]) => {
  const created: Record<string, unknown>[] = [];
  const dataProvider = {
    getList: vi.fn(async (_resource: string, params: any) => {
      // The "already in the pipeline" lookup, then the "last index in stage" lookup.
      if (params.filter["company_id@in"]) {
        return { data: openDeals.map((d, id) => ({ id, ...d })), total: 2 };
      }
      const [top] = [...openDeals].sort((a, b) => b.index - a.index);
      return { data: top ? [{ id: 0, ...top }] : [], total: openDeals.length };
    }),
    create: vi.fn(async (_resource: string, params: any) => {
      if (params.data.name === "Refused") throw new Error("boom");
      created.push(params.data);
      return { data: { id: created.length, ...params.data } };
    }),
  } as unknown as DataProvider;
  return { dataProvider, created };
};

describe("addCompaniesToPipeline", () => {
  it("adds only the businesses without an open deal, below the existing cards", async () => {
    // Arrange
    const { dataProvider, created } = fakeProvider([
      { company_id: 1, index: 4 },
      { company_id: 3, index: 2 },
    ]);
    const companies = [
      { id: 1, name: "Already there" },
      { id: 2, name: "New bakery" },
      { id: 4, name: "New salon" },
    ];

    // Act
    const result = await addCompaniesToPipeline(companies, {
      dataProvider,
      stage: "not-contacted",
      salesId: 7,
    });

    // Assert
    expect(result).toEqual({ added: 2, skipped: 1, failed: 0 });
    expect(created.map((d) => [d.name, d.company_id, d.index])).toEqual([
      ["New bakery", 2, 5],
      ["New salon", 4, 6],
    ]);
    expect(created[0]).toMatchObject({
      stage: "not-contacted",
      sales_id: 7,
      contact_ids: [],
    });
  });

  it("counts a refused card as failed instead of losing the whole batch", async () => {
    // Arrange
    const { dataProvider } = fakeProvider([]);

    // Act
    const result = await addCompaniesToPipeline(
      [
        { id: 1, name: "Refused" },
        { id: 2, name: "Fine" },
      ],
      { dataProvider, stage: "not-contacted" },
    );

    // Assert
    expect(result).toEqual({ added: 1, skipped: 0, failed: 1 });
  });

  it("creates nothing when every business is already in the pipeline", async () => {
    // Arrange
    const { dataProvider } = fakeProvider([{ company_id: 1, index: 0 }]);

    // Act
    const result = await addCompaniesToPipeline([{ id: 1, name: "A" }], {
      dataProvider,
      stage: "not-contacted",
    });

    // Assert
    expect(result).toEqual({ added: 0, skipped: 1, failed: 0 });
    expect(dataProvider.create).not.toHaveBeenCalled();
  });
});
