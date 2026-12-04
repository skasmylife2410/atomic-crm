import { KanbanSquare } from "lucide-react";
import { useDataProvider, useListContext } from "ra-core";
import { useState } from "react";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";

import { useAddToPipeline } from "../deals/useAddToPipeline";
import type { Company } from "../types";

// Past this, the list is too broad to send to the pipeline in one go.
const MAX_BATCH = 1000;

/** Desktop toolbar action: every business in the current list gets a pipeline card. */
export const AddToPipelineButton = () => {
  const { filterValues, total, sort } = useListContext<Company>();
  const dataProvider = useDataProvider();
  const { addToPipeline, isPending, firstStage } = useAddToPipeline();
  const [confirming, setConfirming] = useState(false);
  const count = total ?? 0;

  const confirm = async () => {
    const { data } = await dataProvider.getList<Company>("companies", {
      filter: filterValues,
      pagination: { page: 1, perPage: MAX_BATCH },
      sort,
    });
    await addToPipeline(data);
    setConfirming(false);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={count === 0 || count > MAX_BATCH}
        onClick={() => setConfirming(true)}
      >
        <KanbanSquare />
        Add to pipeline
      </Button>
      <Confirm
        isOpen={confirming}
        loading={isPending}
        title={`Add ${count} ${count === 1 ? "business" : "businesses"} to the pipeline?`}
        content={`Each one that is not in the pipeline yet gets a card in "${firstStage}". Businesses already there are left alone.`}
        confirm="Add to pipeline"
        onConfirm={confirm}
        onClose={() => setConfirming(false)}
      />
    </>
  );
};
