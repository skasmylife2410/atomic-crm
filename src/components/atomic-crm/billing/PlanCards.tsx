import { useGetList, type Identifier } from "ra-core";
import { useState } from "react";

import { PlanTiles } from "./PlanTiles";
import { SendLinkDialog } from "./SendLinkDialog";
import type { BillingPlan } from "./types";

const PLAN_QUERY = {
  pagination: { page: 1, perPage: 20 },
  sort: { field: "sort", order: "ASC" as const },
  filter: { active: true },
};

export const PlanCards = ({ dealId }: { dealId?: Identifier }) => {
  const { data: plans, isPending } = useGetList<BillingPlan>(
    "billing_plans",
    PLAN_QUERY,
  );
  const [open, setOpen] = useState<BillingPlan | null>(null);
  if (isPending) return null;
  return (
    <>
      <PlanTiles plans={plans ?? []} onSend={setOpen} />
      {open ? (
        <SendLinkDialog
          plan={open}
          open
          dealId={dealId}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  );
};
