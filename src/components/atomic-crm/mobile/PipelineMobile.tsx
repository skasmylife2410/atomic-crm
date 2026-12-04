import { ChevronRight, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CallButton } from "../calling/CallButton";
import { CallMark, WebsiteMark } from "../calling/CallMarks";
import { EmailBusinessesDialog } from "../companies/EmailBusinessesDialog";
import { TextBusinessesDialog } from "../interactions/TextBusinessesDialog";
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
  const [reaching, setReaching] = useState<"email" | "text" | null>(null);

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
  // A business with two deals in the stage is still one number and one address.
  const stageCompanies = [
    ...new Map(inStage.map((x) => [x.company.id, x.company])).values(),
  ];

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
        {inStage.length > 0 ? (
          <div className="mb-3 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setReaching("text")}
            >
              <MessageSquare />
              Text {inStage.length}
            </Button>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setReaching("email")}
            >
              <Mail />
              Email {inStage.length}
            </Button>
          </div>
        ) : null}
        <TextBusinessesDialog
          companies={stageCompanies}
          open={reaching === "text"}
          onClose={() => setReaching(null)}
        />
        <EmailBusinessesDialog
          companies={stageCompanies}
          open={reaching === "email"}
          onClose={() => setReaching(null)}
        />
        {isPending ? null : inStage.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nothing in this stage yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {inStage.map(({ deal, company }) => (
              <li key={deal.id} className="flex items-center gap-2 py-3">
                <Link
                  to={`/companies/${company.id}/show`}
                  className="flex min-w-0 flex-1 items-center gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{company.name}</div>
                    <div className="mt-1 flex items-center gap-3 overflow-hidden whitespace-nowrap">
                      <PriorityMark priority={priorityOf(company)} />
                      <WebsiteMark company={company} />
                      <CallMark company={company} />
                      <span className="truncate text-xs text-muted-foreground">
                        {planLabel(deal.categories?.[0])}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
                <CallButton company={company} />
              </li>
            ))}
          </ul>
        )}
      </MobileContent>
    </>
  );
};
