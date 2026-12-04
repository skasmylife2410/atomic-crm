import type { DataProvider, Identifier } from "ra-core";

import { createEachRow } from "../dataImport/createEachRow";
import { lastIndexOf } from "../dataImport/useDealImport";
import type { Company, Deal } from "../types";

// Keeps the `company_id@in` list short enough for a GET request.
const CHUNK = 100;

export interface AddToPipelineResult {
  /** Businesses that got a new card. */
  added: number;
  /** Businesses that already had an open deal. */
  skipped: number;
  /** Cards the backend refused. */
  failed: number;
}

/** Ids of the businesses that already have an open (not archived) deal. */
const companiesInPipeline = async (
  companies: Pick<Company, "id">[],
  dataProvider: DataProvider,
): Promise<Set<Identifier>> => {
  const inPipeline = new Set<Identifier>();
  for (let start = 0; start < companies.length; start += CHUNK) {
    const ids = companies.slice(start, start + CHUNK).map((c) => c.id);
    const { data } = await dataProvider.getList<Deal>("deals", {
      filter: { "company_id@in": `(${ids.join(",")})`, "archived_at@is": null },
      pagination: { page: 1, perPage: CHUNK * 10 },
      sort: { field: "id", order: "ASC" },
    });
    for (const deal of data) {
      if (deal.company_id != null) inPipeline.add(deal.company_id);
    }
  }
  return inPipeline;
};

/**
 * Gives every business that is not in the pipeline yet a card in `stage`,
 * appended below the cards already there so the board stays sortable.
 */
export const addCompaniesToPipeline = async (
  companies: Pick<Company, "id" | "name">[],
  {
    dataProvider,
    stage,
    salesId,
  }: { dataProvider: DataProvider; stage: string; salesId?: Identifier },
): Promise<AddToPipelineResult> => {
  const inPipeline = await companiesInPipeline(companies, dataProvider);
  const newcomers = companies.filter((c) => !inPipeline.has(c.id));
  if (newcomers.length === 0) {
    return { added: 0, skipped: companies.length, failed: 0 };
  }
  const firstIndex = (await lastIndexOf(stage, dataProvider)) + 1;
  const now = new Date().toISOString();
  const added = await createEachRow(
    newcomers.map((company, position) =>
      dataProvider.create("deals", {
        data: {
          name: company.name,
          company_id: company.id,
          contact_ids: [],
          categories: [],
          stage,
          sales_id: salesId,
          index: firstIndex + position,
          created_at: now,
          updated_at: now,
        },
      }),
    ),
  );
  return {
    added,
    skipped: companies.length - newcomers.length,
    failed: newcomers.length - added,
  };
};
