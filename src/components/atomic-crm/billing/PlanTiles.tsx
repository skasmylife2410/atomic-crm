import { Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  groupPlans,
  PLAN_MODES,
  tilePrice,
  tileTerms,
  type PlanGroup,
  type PlanMode,
} from "./billingUtils";
import { PLAN_DETAILS } from "./planDetails";
import type { BillingPlan } from "./types";

// Laid out like the plan tiles on Apple One's page (apple.com/apple-one), the same
// layout as the Killer Design site's plans: one rounded tile per plan on a tinted
// panel, a coloured price, a hairline, the plan's list and an outlined pill button.
// Three tiles side by side once the panel is wide enough, stacked below that.

const PlanTile = ({
  group,
  mode,
  onSend,
}: {
  group: PlanGroup;
  mode: PlanMode;
  onSend: (plan: BillingPlan) => void;
}) => {
  const plan = group.modes[mode];
  if (!plan) return null;
  const details = PLAN_DETAILS[group.key];
  const terms = tileTerms(group, mode);
  return (
    <article className="relative flex flex-col rounded-[20px] bg-card px-6 pt-6 pb-8 text-card-foreground @2xl:px-5 @2xl:pt-5 @2xl:pb-9">
      <div className="border-b border-foreground pb-[18px] @2xl:min-h-[200px]">
        <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[21px] leading-[1.381] font-semibold">
          {group.name}
          {details?.popular ? (
            <span className="rounded-xl bg-primary px-[11px] py-[3px] text-xs leading-4 font-semibold whitespace-nowrap text-primary-foreground @2xl:absolute @2xl:-top-[11px] @2xl:left-5">
              Most popular
            </span>
          ) : null}
        </h3>
        <p className="mt-[5px] text-[32px] leading-tight font-bold text-primary tabular-nums">
          {tilePrice(plan)}
        </p>
        {details ? (
          <p className="mt-2.5 text-[17px] leading-[1.235] @2xl:mt-[5px] @2xl:text-sm @2xl:leading-[1.43]">
            {details.tagline}
          </p>
        ) : null}
        <p className="mt-[15px] text-xs leading-4 font-bold @2xl:mt-2.5">
          {terms.before}
          <span className="text-primary">{terms.mark}</span>
          {terms.after}
        </p>
      </div>
      <ul className="mt-[18px] flex flex-1 flex-col gap-[13px] text-[17px] leading-[1.3] @2xl:gap-[9px] @2xl:text-sm">
        {details?.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-[30px] @2xl:mt-[34px]">
        <Button
          variant="outline"
          onClick={() => onSend(plan)}
          disabled={!plan.payment_link_url}
          aria-label={`Send ${group.name} payment link`}
          className="h-auto min-h-11 rounded-full border-foreground bg-transparent px-[18px] text-[17px] font-normal hover:bg-foreground hover:text-background dark:bg-transparent dark:hover:bg-foreground @2xl:min-h-9 @2xl:px-3 @2xl:text-sm"
        >
          Send link
          <Send />
        </Button>
      </div>
    </article>
  );
};

export const PlanTiles = ({
  plans,
  onSend,
}: {
  plans: BillingPlan[];
  onSend: (plan: BillingPlan) => void;
}) => {
  const [mode, setMode] = useState<PlanMode>("12");
  const groups = groupPlans(plans);
  const modes = PLAN_MODES.filter((m) => groups.some((g) => g.modes[m.id]));
  return (
    <div className="@container rounded-2xl bg-muted px-3 py-5">
      {modes.length > 1 ? (
        <div
          role="group"
          aria-label="Way to pay"
          className="mx-auto flex w-fit rounded-full bg-foreground/10 p-1"
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full px-3 text-sm font-semibold whitespace-nowrap @md:px-4 @md:text-[15px]",
                mode === m.id && "bg-card text-card-foreground",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      ) : null}
      <div
        className={cn(
          "mt-6 grid gap-5 @2xl:grid-cols-3 @2xl:gap-2.5",
          groups.length === 1 && "mx-auto max-w-sm @2xl:grid-cols-1",
        )}
      >
        {groups.map((group) => (
          <PlanTile key={group.key} group={group} mode={mode} onSend={onSend} />
        ))}
      </div>
    </div>
  );
};
