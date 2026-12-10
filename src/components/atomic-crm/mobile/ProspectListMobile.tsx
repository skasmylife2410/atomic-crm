import {
  Mail,
  MessageSquare,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { EmailBusinessesDialog } from "../companies/EmailBusinessesDialog";
import { ProspectFilters } from "../companies/ProspectFilters";
import {
  matchesProspectFilter,
  type ProspectFilter,
} from "../companies/prospectFilters";
import { useAddToPipeline } from "../deals/useAddToPipeline";
import { TextBusinessesDialog } from "../interactions/TextBusinessesDialog";
import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { LEAD_STATUSES, byLeadStatus } from "../leads/leadStatus";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { useSendBoard } from "../send/useSendBoard";
import type { Company, LeadStatus } from "../types";
import { ProspectRow } from "./ProspectRow";

const CHIP = "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium";
const CHIP_ON = "border-foreground bg-foreground text-background";

type Heat = "all" | LeadStatus | "unrated";
const HEATS: { value: Heat; label: string }[] = [
  { value: "all", label: "Any rating" },
  ...LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label })),
  { value: "unrated", label: "Not rated" },
];

const hasHeat = (c: Company, heat: Heat): boolean =>
  heat === "all" ||
  (heat === "unrated" ? !c.lead_status : c.lead_status === heat);

const ALL_STAGES = "all";

/**
 * Every business in one list, filtered by where it stands in the pipeline.
 * A business that has no card yet counts in the first stage.
 */
export const ProspectListMobile = () => {
  const { others, ready, waiting, paid, byCompany, isPending } = useSendBoard();
  const { homeZipcode, dealStages } = useConfigurationContext();
  const firstStageValue = dealStages[0]?.value ?? "";
  const [stage, setStage] = useState<string>(ALL_STAGES);
  const [heat, setHeat] = useState<Heat>("all");
  const [query, setQuery] = useState("");
  const [more, setMore] = useState<ProspectFilter>({});
  const [showMore, setShowMore] = useState(false);
  const moreCount =
    Object.values(more).filter((v) => v !== undefined).length +
    (heat === "all" ? 0 : 1);
  const { addToPipeline, isPending: isAdding, firstStage } = useAddToPipeline();
  const [confirmAdd, setConfirmAdd] = useState(false);
  const [reaching, setReaching] = useState<"email" | "text" | null>(null);

  // The board keeps the businesses in research-priority order within each group.
  const companies = [...ready, ...waiting, ...others, ...paid].map(
    (business) => business.company,
  );
  const stageOf = (c: Company) =>
    byCompany.get(c.id)?.deal?.stage ?? firstStageValue;
  // Most businesses sit in the first stage, so a row only names its stage
  // once the business has moved on, and not when the list shows one stage.
  const stageNote = (c: Company) => {
    const value = stageOf(c);
    if (stage !== ALL_STAGES || value === firstStageValue) return undefined;
    return dealStages.find((s) => s.value === value)?.label;
  };

  const inRange = companies.filter(
    (c) => matchesProspectFilter(c, more, homeZipcode) && hasHeat(c, heat),
  );
  const countIn = (value: string) =>
    inRange.filter((c) => stageOf(c) === value).length;
  const q = query.trim().toLowerCase();
  const visible = inRange.filter(
    (c) =>
      (stage === ALL_STAGES || stageOf(c) === stage) &&
      (!q ||
        c.name.toLowerCase().includes(q) ||
        (c.address ?? "").toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)),
  );
  // Stable sort keeps the research priority order inside each lead status.
  visible.sort(byLeadStatus);
  const newcomers = visible.filter((c) => !byCompany.get(c.id)?.deal);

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
        <div
          role="group"
          aria-label="Stage"
          className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1"
        >
          <button
            type="button"
            onClick={() => setShowMore((value) => !value)}
            aria-expanded={showMore}
            aria-label="More filters"
            className={cn(
              CHIP,
              "inline-flex items-center gap-1.5",
              moreCount > 0 ? "border-foreground" : "border-border",
            )}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            {moreCount > 0 ? (
              <span className="tabular-nums">{moreCount}</span>
            ) : null}
          </button>
          {[{ value: ALL_STAGES, label: "All" }, ...dealStages].map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStage(s.value)}
              aria-pressed={stage === s.value}
              className={cn(
                CHIP,
                stage === s.value ? CHIP_ON : "border-border",
              )}
            >
              {s.label}{" "}
              <span className="tabular-nums opacity-70">
                {s.value === ALL_STAGES ? inRange.length : countIn(s.value)}
              </span>
            </button>
          ))}
        </div>
        {showMore ? (
          <div className="mb-3 flex flex-col gap-2">
            <div
              role="group"
              aria-label="Lead rating"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
            >
              {HEATS.map((h) => (
                <button
                  key={h.value}
                  type="button"
                  onClick={() => setHeat(h.value)}
                  aria-pressed={heat === h.value}
                  className={cn(
                    CHIP,
                    heat === h.value ? CHIP_ON : "border-border",
                  )}
                >
                  {h.label}
                </button>
              ))}
            </div>
            <ProspectFilters filter={more} onChange={setMore} />
          </div>
        ) : null}
        {visible.length > 0 ? (
          <div className="mb-3 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-11"
                onClick={() => setReaching("text")}
              >
                <MessageSquare />
                Text {visible.length}
              </Button>
              <Button
                variant="outline"
                className="h-11"
                onClick={() => setReaching("email")}
              >
                <Mail />
                Email {visible.length}
              </Button>
            </div>
            {newcomers.length > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-9 self-start px-2 text-muted-foreground"
                onClick={() => setConfirmAdd(true)}
              >
                <Plus />
                Add {newcomers.length} to pipeline
              </Button>
            ) : null}
          </div>
        ) : null}
        <TextBusinessesDialog
          companies={visible}
          open={reaching === "text"}
          onClose={() => setReaching(null)}
        />
        <EmailBusinessesDialog
          companies={visible}
          open={reaching === "email"}
          onClose={() => setReaching(null)}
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
            {visible.map((company) => (
              <ProspectRow
                key={company.id}
                company={company}
                stage={stageNote(company)}
                isDemoReady={byCompany.get(company.id)?.status === "ready"}
              />
            ))}
          </ul>
        )}
      </MobileContent>
    </>
  );
};
