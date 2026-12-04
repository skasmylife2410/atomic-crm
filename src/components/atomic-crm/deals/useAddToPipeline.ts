import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataProvider, useGetIdentity, useNotify } from "ra-core";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company } from "../types";
import {
  addCompaniesToPipeline,
  type AddToPipelineResult,
} from "./addToPipeline";

const summary = ({ added, skipped, failed }: AddToPipelineResult) => {
  const parts = [
    `${added} added to the pipeline`,
    skipped > 0 ? `${skipped} already there` : "",
    failed > 0 ? `${failed} could not be added` : "",
  ];
  return parts.filter(Boolean).join(", ");
};

/** Puts businesses in the first stage of the pipeline and reports what happened. */
export const useAddToPipeline = () => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const { identity } = useGetIdentity();
  const { dealStages } = useConfigurationContext();
  const notify = useNotify();

  const mutation = useMutation({
    mutationFn: (companies: Pick<Company, "id" | "name">[]) =>
      addCompaniesToPipeline(companies, {
        dataProvider,
        stage: dealStages[0]?.value ?? "",
        salesId: identity?.id,
      }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      notify(summary(result), { type: result.failed > 0 ? "warning" : "info" });
    },
    onError: () =>
      notify("Could not add the businesses to the pipeline. Try again.", {
        type: "error",
      }),
  });

  return {
    addToPipeline: mutation.mutateAsync,
    isPending: mutation.isPending,
    firstStage: dealStages[0]?.label ?? "",
  };
};
