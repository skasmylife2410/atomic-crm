import { useId } from "react";
import { cn } from "@/lib/utils";

import {
  planSummary,
  PRICE_LISTS,
  type PriceListId,
} from "../billing/billingUtils";
import type { BillingPlan } from "../billing/types";
import type { Website } from "../types";
import { demoLabel } from "./sendBoard";
import type { SendWhat } from "./sendPackage";

const SELECT =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base";

const LIST_LABEL: Record<PriceListId, string> = {
  main: "United States",
  co: "Colombia",
};

const LIST_NOTE: Record<PriceListId, string> = {
  main: "Prices in dollars, message in English.",
  co: "Prices in Colombian pesos, message in Spanish. 12 months or yearly only.",
};

const Choice = ({
  name,
  checked,
  onPick,
  label,
  hint,
  children,
}: {
  name: string;
  checked: boolean;
  onPick: () => void;
  label: string;
  hint: string;
  children?: React.ReactNode;
}) => (
  <div
    className={cn(
      "rounded-lg border border-border",
      checked && "border-foreground",
    )}
  >
    <label className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2.5">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onPick}
        className="size-4 shrink-0 accent-primary"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
    </label>
    {checked && children ? <div className="px-3 pb-3">{children}</div> : null}
  </div>
);

/** What to send and at which prices. The demo choice only shows for a business that has one. */
export const SendChoices = ({
  what,
  onWhat,
  list,
  onList,
  demos,
  demoId,
  onDemo,
  businessName = "",
  plans,
  planId,
  onPlan,
}: {
  what: SendWhat;
  onWhat: (what: SendWhat) => void;
  list: PriceListId;
  onList: (list: PriceListId) => void;
  demos: Website[];
  demoId?: Website["id"];
  onDemo: (id: string) => void;
  /** Whose demos these are, so their names can drop the business in front. */
  businessName?: string;
  /** The plans of the chosen price list that have a payment link. */
  plans: BillingPlan[];
  planId?: BillingPlan["id"];
  onPlan: (id: string) => void;
}) => {
  const name = useId();
  const demo = demos.find((site) => site.id === demoId) ?? demos[0];
  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">What to send</legend>
        {demos.length > 0 ? (
          <Choice
            name={name}
            checked={what === "demo"}
            onPick={() => onWhat("demo")}
            label="Their demo, with plans"
            hint={
              demos.length === 1
                ? demoLabel(demo.name, businessName)
                : "Their site, with a button to see the plans"
            }
          >
            {demos.length > 1 ? (
              <select
                aria-label="Which demo"
                className={SELECT}
                value={String(demo.id)}
                onChange={(event) => onDemo(event.target.value)}
              >
                {demos.map((site) => (
                  <option key={site.id} value={String(site.id)}>
                    {demoLabel(site.name, businessName)}
                  </option>
                ))}
              </select>
            ) : null}
          </Choice>
        ) : null}
        <Choice
          name={name}
          checked={what === "plans"}
          onPick={() => onWhat("plans")}
          label="All plans"
          hint="One page with every plan. They pick one and sign by paying."
        />
        <Choice
          name={name}
          checked={what === "plan"}
          onPick={() => onWhat("plan")}
          label="One plan"
          hint="The payment link for the plan you agreed on."
        >
          {plans.length > 0 ? (
            <select
              aria-label="Which plan"
              className={SELECT}
              value={planId ?? ""}
              onChange={(event) => onPlan(event.target.value)}
            >
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.label} – {planSummary(plan)}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-muted-foreground">
              No plan with a payment link in these prices yet.
            </p>
          )}
        </Choice>
      </fieldset>
      <div className="flex flex-col gap-2">
        <div
          role="group"
          aria-label="Prices"
          className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
        >
          {PRICE_LISTS.map(({ id }) => (
            <button
              key={id}
              type="button"
              aria-pressed={list === id}
              onClick={() => onList(id)}
              className={cn(
                "min-h-10 cursor-pointer rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                list === id
                  ? "bg-card text-card-foreground shadow-xs"
                  : "text-muted-foreground",
              )}
            >
              {LIST_LABEL[id]}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{LIST_NOTE[list]}</p>
      </div>
    </div>
  );
};
