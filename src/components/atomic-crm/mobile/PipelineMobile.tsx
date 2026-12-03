import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company } from "../types";
import { PriorityMark } from "./PriorityMark";
import { byPriorityThenName, priorityOf } from "./priority";
import { useProspects } from "./useProspects";

export const PipelineMobile = () => {
  const { dealStages, dealCategories } = useConfigurationContext();
  const { companies, deals, isPending } = useProspects();
  const [stage, setStage] = useState<string>(dealStages[0]?.value ?? "");

  const companyById = new Map(companies.map((c) => [c.id, c]));
  const planLabel = (value?: string) =>
    dealCategories.find((c) => c.value === value)?.label ?? "";
  const inStage = deals
    .filter((d) => d.stage === stage)
    .map((d) => ({ deal: d, company: companyById.get(d.company_id) }))
    .filter((x): x is { deal: (typeof deals)[number]; company: Company } =>
      Boolean(x.company),
    )
    .sort((a, b) => byPriorityThenName(a.company, b.company));

  return (
    <>
      <MobileHeader>
        <h1 className="text-xl font-semibold">Pipeline</h1>
      </MobileHeader>
      <MobileContent>
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {dealStages.map((s) => {
            const count = deals.filter((d) => d.stage === s.value).length;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setStage(s.value)}
                aria-pressed={stage === s.value}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium",
                  stage === s.value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border",
                )}
              >
                {s.label}{" "}
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        {isPending ? null : inStage.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nothing in this stage yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {inStage.map(({ deal, company }) => (
              <li key={deal.id}>
                <Link
                  to={`/companies/${company.id}/show`}
                  className="flex items-center gap-2 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{company.name}</div>
                    <div className="mt-1 flex items-center gap-3">
                      <PriorityMark priority={priorityOf(company)} />
                      <span className="truncate text-xs text-muted-foreground">
                        {planLabel(deal.categories?.[0])}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </MobileContent>
    </>
  );
};
