import { Send } from "lucide-react";
import { useGetList, type Identifier } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import { PlanTiles } from "./PlanTiles";
import { SendLinkDialog } from "./SendLinkDialog";
import { SendOfferDialog } from "./SendOfferDialog";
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
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  if (isPending) return null;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-border p-4">
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-sm font-semibold">Let them choose</p>
          <p className="text-sm text-muted-foreground">
            One link with every plan. They pick one and sign by paying.
          </p>
        </div>
        <Button onClick={() => setIsOfferOpen(true)}>
          <Send />
          Send all plans
        </Button>
      </div>
      <PlanTiles plans={plans ?? []} onSend={setOpen} />
      {open ? (
        <SendLinkDialog
          plan={open}
          open
          dealId={dealId}
          onClose={() => setOpen(null)}
        />
      ) : null}
      {isOfferOpen ? (
        <SendOfferDialog
          open
          dealId={dealId}
          onClose={() => setIsOfferOpen(false)}
        />
      ) : null}
    </div>
  );
};
