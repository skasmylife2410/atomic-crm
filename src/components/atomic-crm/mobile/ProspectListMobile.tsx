import { ChevronRight, Phone, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { EmailBusinessesDialog } from "../companies/EmailBusinessesDialog";
import { ProspectFilters } from "../companies/ProspectFilters";
import {
  matchesProspectFilter,
  type ProspectFilter,
} from "../companies/prospectFilters";
import { useAddToPipeline } from "../deals/useAddToPipeline";
import { LEAD_STATUSES, byLeadStatus } from "../leads/leadStatus";
import { LeadDot } from "../leads/LeadStatusPicker";
import type { Company, LeadStatus } from "../types";
import { PriorityMark } from "./PriorityMark";
import { priorityOf, summaryOf } from "./priority";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { useStageLabel } from "./StageLabel";
import { useProspects } from "./useProspects";

type Filter = "all" | LeadStatus | "unrated";
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  ...LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label })),
  { value: "unrated", label: "Not rated" },
];

const matches = (c: Company, f: Filter): boolean =>
  f === "all" || (f === "unrated" ? !c.lead_status : c.lead_status === f);

export const ProspectListMobile = () => {
  const { companies, dealByCompany, isPending } = useProspects();
  const stageLabel = useStageLabel();
  const { homeZipcode } = useConfigurationContext();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [more, setMore] = useState<ProspectFilter>({});
  const [showMore, setShowMore] = useState(false);
  const moreCount = Object.values(more).filter((v) => v !== undefined).length;
  const { addToPipeline, isPending: isAdding, firstStage } = useAddToPipeline();
  const [confirmAdd, setConfirmAdd] = useState(false);
  const [emailing, setEmailing] = useState(false);

  const inRange = companies.filter((c) =>
    matchesProspectFilter(c, more, homeZipcode),
  );
  const counts = Object.fromEntries(
    FILTERS.map((f) => [
      f.value,
      inRange.filter((c) => matches(c, f.value)).length,
    ]),
  );
  const q = query.trim().toLowerCase();
  const visible = inRange.filter(
    (c) =>
      matches(c, filter) &&
      (!q ||
        c.name.toLowerCase().includes(q) ||
        (c.address ?? "").toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)),
  );
  // Stable sort keeps the research priority order inside each lead status.
  visible.sort(byLeadStatus);
  const newcomers = visible.filter((c) => !dealByCompany.has(c.id));

  return (
    <>
      <MobileHeader>
        <h1 className="text-xl font-semibold">Prospects</h1>
      </MobileHeader>
      <MobileContent>
        <label className="relative mb-3 block">
          <span className="sr-only">Search prospects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, street or note"
            className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-base"
          />
        </label>
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            type="button"
            onClick={() => setShowMore((value) => !value)}
            aria-expanded={showMore}
            aria-label="More filters"
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium",
              moreCount > 0 ? "border-foreground" : "border-border",
            )}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            {moreCount > 0 ? (
              <span className="tabular-nums">{moreCount}</span>
            ) : null}
          </button>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium",
                filter === f.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border",
              )}
            >
              {f.label}{" "}
              <span className="tabular-nums opacity-70">{counts[f.value]}</span>
            </button>
          ))}
        </div>
        {showMore ? (
          <div className="mb-3">
            <ProspectFilters filter={more} onChange={setMore} />
          </div>
        ) : null}
        {visible.length > 0 ? (
          <div className="mb-3 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-11"
              disabled={newcomers.length === 0}
              onClick={() => setConfirmAdd(true)}
            >
              {newcomers.length > 0
                ? `Add ${newcomers.length} to pipeline`
                : "All in pipeline"}
            </Button>
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setEmailing(true)}
            >
              Email {visible.length}
            </Button>
          </div>
        ) : null}
        <EmailBusinessesDialog
          companies={visible}
          open={emailing}
          onClose={() => setEmailing(false)}
        />
        <Confirm
          isOpen={confirmAdd}
          loading={isAdding}
          title={`Add ${newcomers.length} to the pipeline?`}
          content={`Each business in this list that is not in the pipeline yet gets a card in "${firstStage}".`}
          confirm="Add to pipeline"
          onConfirm={async () => {
            await addToPipeline(newcomers);
            setConfirmAdd(false);
          }}
          onClose={() => setConfirmAdd(false)}
        />
        {isPending ? null : visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No prospects match.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {visible.map((company) => {
              const deal = dealByCompany.get(company.id);
              return (
                <li key={company.id} className="flex items-center gap-2 py-3">
                  <Link
                    to={`/companies/${company.id}/show`}
                    className="flex min-w-0 flex-1 items-center gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">
                          {company.name}
                        </span>
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {summaryOf(company) || company.city}
                      </div>
                      <div className="mt-1 flex items-center gap-3">
                        <LeadDot status={company.lead_status} />
                        <PriorityMark priority={priorityOf(company)} />
                        {deal ? (
                          <span className="text-xs text-muted-foreground">
                            {stageLabel(deal.stage)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                  {company.phone_number ? (
                    <a
                      href={`tel:${company.phone_number.replace(/[^\d+]/g, "")}`}
                      aria-label={`Call ${company.name}`}
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-border"
                    >
                      <Phone className="size-4" />
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </MobileContent>
    </>
  );
};
