import { Send } from "lucide-react";
import { useGetList } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  groupPlans,
  PLAN_MODES,
  PRICE_LISTS,
  priceListOf,
  tilePrice,
  tileTerms,
  type PlanGroup,
  type PriceListId,
} from "./billingUtils";
import { PLAN_DETAILS } from "./planDetails";
import type { BillingPlan } from "./types";

const PLAN_QUERY = {
  pagination: { page: 1, perPage: 50 },
  sort: { field: "sort", order: "ASC" as const },
  filter: { active: true },
};

const LIST_LABEL: Record<PriceListId, string> = {
  main: "United States",
  co: "Colombia",
};

const LIST_NOTE: Record<PriceListId, string> = {
  main: "Dollars, sent in English.",
  co: "Colombian pesos, sent in Spanish. 12 months or yearly only, no month to month. Leaving early means settling up at the yearly price.",
};

const PlanBlock = ({
  group,
  onSend,
}: {
  group: PlanGroup;
  onSend: (plan: BillingPlan) => void;
}) => {
  const details = PLAN_DETAILS[group.key];
  return (
    <article className="flex flex-col rounded-lg border border-border p-3">
      <h3 className="flex min-h-7 flex-wrap items-center gap-2 font-semibold">
        {group.name}
        {details?.popular ? (
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
            Most popular
          </span>
        ) : null}
      </h3>
      {details ? (
        <p className="text-sm text-muted-foreground">{details.tagline}</p>
      ) : null}
      <ul className="mt-2 divide-y divide-border">
        {PLAN_MODES.map((mode) => {
          const plan = group.modes[mode.id];
          if (!plan) return null;
          const terms = tileTerms(group, mode.id);
          return (
            <li key={mode.id} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="font-medium tabular-nums">{tilePrice(plan)}</p>
                <p className="text-sm text-muted-foreground">
                  {terms.before}
                  {terms.mark}
                  {terms.after}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-9 shrink-0"
                disabled={!plan.payment_link_url}
                aria-label={`Send ${plan.label} payment link`}
                onClick={() => onSend(plan)}
              >
                <Send />
                Send link
              </Button>
            </li>
          );
        })}
      </ul>
      {details ? (
        <details className="mt-1 text-sm">
          <summary className="min-h-9 cursor-pointer py-2 font-medium text-primary">
            What is included
          </summary>
          <ul className="flex list-disc flex-col gap-1 pb-1 pl-5 text-muted-foreground">
            {details.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </article>
  );
};

/** The price list to check at the door: every plan, each way to pay, and a button to send its payment link. */
export const PlanPrices = ({
  onSend,
}: {
  onSend: (plan: BillingPlan) => void;
}) => {
  const { data: plans, isPending } = useGetList<BillingPlan>(
    "billing_plans",
    PLAN_QUERY,
  );
  const [list, setList] = useState<PriceListId>("main");
  if (isPending) return null;
  const all = plans ?? [];
  if (all.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        No plans yet. They show up here once they are set up in Stripe.
      </p>
    );
  }
  const lists = PRICE_LISTS.filter((l) =>
    all.some((plan) => priceListOf(plan) === l.id),
  );
  const groups = groupPlans(all.filter((plan) => priceListOf(plan) === list));
  return (
    <div className="@container flex flex-col gap-3">
      {lists.length > 1 ? (
        <div
          role="group"
          aria-label="Price list"
          className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg bg-muted p-1"
        >
          {lists.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={list === l.id}
              onClick={() => setList(l.id)}
              className={cn(
                "min-h-9 cursor-pointer rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                list === l.id
                  ? "bg-card text-card-foreground shadow-xs"
                  : "text-muted-foreground",
              )}
            >
              {LIST_LABEL[l.id]}
            </button>
          ))}
        </div>
      ) : null}
      <p className="text-sm text-muted-foreground">{LIST_NOTE[list]}</p>
      <div className="grid gap-3 @2xl:grid-cols-3">
        {groups.map((group) => (
          <PlanBlock key={group.key} group={group} onSend={onSend} />
        ))}
      </div>
    </div>
  );
};
