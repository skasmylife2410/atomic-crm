import type { DataProvider, Identifier } from "ra-core";

import { addCompaniesToPipeline } from "../deals/addToPipeline";
import type { Company, Deal, Interaction } from "../types";

const openDealOf = async (
  companyId: Identifier,
  dataProvider: DataProvider,
): Promise<Deal | undefined> => {
  const { data } = await dataProvider.getList<Deal>("deals", {
    filter: { company_id: companyId, "archived_at@is": null },
    pagination: { page: 1, perPage: 1 },
    sort: { field: "index", order: "ASC" },
  });
  return data[0];
};

/**
 * The business's open pipeline card, created in `stage` when it has none.
 * A link is tied to this card, so a payment lands on the right business.
 */
export const ensureDeal = async (
  company: Pick<Company, "id" | "name">,
  {
    dataProvider,
    stage,
    salesId,
  }: { dataProvider: DataProvider; stage: string; salesId?: Identifier },
): Promise<Deal> => {
  const existing = await openDealOf(company.id, dataProvider);
  if (existing) return existing;
  await addCompaniesToPipeline([company], { dataProvider, stage, salesId });
  const created = await openDealOf(company.id, dataProvider);
  if (!created) throw new Error("The pipeline card could not be created.");
  return created;
};

export type RecordedSend = {
  interaction: Interaction;
  deal?: Deal;
  /** The stage the card was in, when sending moved it. */
  previousStage?: string;
};

/**
 * Writes a send down: a text or email on the business timeline, and the card
 * moved to the "sent" stage unless it is already there or already won.
 */
export const recordSend = async ({
  dataProvider,
  company,
  deal,
  kind,
  note,
  salesId,
  sentStage,
  wonStages,
}: {
  dataProvider: DataProvider;
  company: Pick<Company, "id">;
  deal?: Deal;
  kind: "text" | "email";
  note: string;
  salesId?: Identifier;
  sentStage?: string;
  wonStages: string[];
}): Promise<RecordedSend> => {
  const now = new Date().toISOString();
  const { data: interaction } = await dataProvider.create<Interaction>(
    "interactions",
    {
      data: {
        company_id: company.id,
        sales_id: salesId,
        kind,
        outcome: "sent",
        note,
        date: now,
      },
    },
  );
  const moves =
    deal != null &&
    sentStage != null &&
    deal.stage !== sentStage &&
    !wonStages.includes(deal.stage);
  if (!moves) return { interaction, deal };
  const { data: moved } = await dataProvider.update<Deal>("deals", {
    id: deal.id,
    data: { stage: sentStage, updated_at: now },
    previousData: deal,
  });
  return { interaction, deal: moved, previousStage: deal.stage };
};

/** Takes a send back: the timeline entry goes, and the card returns to the stage it was in. */
export const undoSend = async (
  { interaction, deal, previousStage }: RecordedSend,
  dataProvider: DataProvider,
) => {
  await dataProvider.delete("interactions", {
    id: interaction.id,
    previousData: interaction,
  });
  if (deal && previousStage) {
    await dataProvider.update<Deal>("deals", {
      id: deal.id,
      data: { stage: previousStage },
      previousData: deal,
    });
  }
};
