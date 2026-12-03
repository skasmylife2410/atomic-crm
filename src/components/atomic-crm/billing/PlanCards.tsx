import { Send } from "lucide-react";
import { useGetList, type Identifier } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import { formatCents } from "./billingUtils";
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {plans?.map((plan) => (
          <div
            key={plan.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div className="min-w-0">
              <div className="font-medium">{plan.label}</div>
              <div className="text-sm text-muted-foreground tabular-nums">
                {plan.setup_cents > 0
                  ? `${formatCents(plan.setup_cents)} + ${formatCents(plan.monthly_cents)}/mo`
                  : `${formatCents(plan.monthly_cents)}/mo · no setup fee`}
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setOpen(plan)}
              disabled={!plan.payment_link_url}
            >
              <Send />
              Send link
            </Button>
          </div>
        ))}
      </div>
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
