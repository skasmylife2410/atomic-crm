import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDataProvider, useGetIdentity } from "ra-core";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Deal } from "../types";
import {
  ensureDeal,
  recordSend,
  undoSend,
  type RecordedSend,
} from "./recordSend";
import { sentStageOf } from "./sendBoard";

const REFRESHED = ["deals", "interactions", "companies"];

/** The business's pipeline card, made on the spot when it has none, so the link can be tied to it. */
export const useEnsureDeal = (
  company?: Pick<Company, "id" | "name">,
  existing?: Deal,
) => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const { identity } = useGetIdentity();
  const { dealStages } = useConfigurationContext();
  const stage = dealStages[0]?.value;

  const query = useQuery({
    queryKey: ["send", "ensure-deal", company?.id],
    queryFn: async () => {
      const deal = await ensureDeal(company!, {
        dataProvider,
        stage,
        salesId: identity?.id,
      });
      await queryClient.invalidateQueries({ queryKey: ["deals"] });
      return deal;
    },
    enabled:
      company != null && existing == null && stage != null && identity != null,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const deal = existing ?? query.data;
  return {
    deal,
    isPending: company != null && deal == null && !query.isError,
    isError: deal == null && query.isError,
    retry: () => query.refetch(),
  };
};

/** Saves a send on the business timeline and moves its card, with a way to take it back. */
export const useRecordSend = () => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const { identity } = useGetIdentity();
  const { dealStages, dealPipelineStatuses } = useConfigurationContext();
  const sentStage = sentStageOf(dealStages);

  const refresh = () =>
    Promise.all(
      REFRESHED.map((resource) =>
        queryClient.invalidateQueries({ queryKey: [resource] }),
      ),
    );

  const record = useMutation({
    mutationFn: (input: {
      company: Pick<Company, "id">;
      deal?: Deal;
      kind: "text" | "email";
      note: string;
    }) =>
      recordSend({
        ...input,
        dataProvider,
        salesId: identity?.id,
        sentStage,
        wonStages: dealPipelineStatuses,
      }),
    onSuccess: refresh,
  });

  const undo = useMutation({
    mutationFn: (recorded: RecordedSend) => undoSend(recorded, dataProvider),
    onSuccess: refresh,
  });

  return {
    record,
    undo,
    sentStageLabel: dealStages.find((stage) => stage.value === sentStage)
      ?.label,
  };
};
