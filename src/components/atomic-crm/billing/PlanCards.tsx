import { Send } from "lucide-react";
import { useGetList, type Identifier } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PRICE_LISTS, priceListOf, type PriceListId } from "./billingUtils";
import { PlanTiles } from "./PlanTiles";
import { SendLinkDialog } from "./SendLinkDialog";
import { SendOfferDialog } from "./SendOfferDialog";
import type { BillingPlan } from "./types";

const PLAN_QUERY = {
  pagination: { page: 1, perPage: 50 },
  sort: { field: "sort", order: "ASC" as const },
  filter: { active: true },
};

const LIST_NOTE: Record<PriceListId, string> = {
  main: "One link with every plan. They pick one and sign by paying.",
  lite: "The cheaper Lite plan, in US dollars. They pick how to pay and sign by paying.",
  co: "The Colombia plan in pesos, sent in Spanish: 12 months or yearly, no month to month. They sign by paying.",
};

export const PlanCards = ({ dealId }: { dealId?: Identifier }) => {
  const { data: plans, isPending } = useGetList<BillingPlan>(
    "billing_plans",
    PLAN_QUERY,
  );
  const [list, setList] = useState<PriceListId>("main");
  const [open, setOpen] = useState<BillingPlan | null>(null);
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  if (isPending) return null;
  const all = plans ?? [];
  const lists = PRICE_LISTS.filter((l) =>
    all.some((plan) => priceListOf(plan) === l.id),
  );
  const shown = all.filter((plan) => priceListOf(plan) === list);
  return (
    <div className="flex flex-col gap-3">
      {lists.length > 1 ? (
        <div
          role="group"
          aria-label="Price list"
          className="flex flex-wrap gap-2"
        >
          {lists.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={list === l.id}
              onClick={() => setList(l.id)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full border border-border px-4 text-sm font-medium",
                list === l.id &&
                  "border-foreground bg-foreground text-background",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-border p-4">
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-sm font-semibold">Let them choose</p>
          <p className="text-sm text-muted-foreground">{LIST_NOTE[list]}</p>
        </div>
        <Button onClick={() => setIsOfferOpen(true)}>
          <Send />
          Send all plans
        </Button>
      </div>
      <PlanTiles plans={shown} onSend={setOpen} />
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
          list={list}
          dealId={dealId}
          onClose={() => setIsOfferOpen(false)}
        />
      ) : null}
    </div>
  );
};
