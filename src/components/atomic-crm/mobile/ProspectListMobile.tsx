import { ChevronRight, Phone, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { PriorityMark } from "./PriorityMark";
import { PRIORITIES, priorityOf, summaryOf, type Priority } from "./priority";
import { useStageLabel } from "./StageLabel";
import { useProspects } from "./useProspects";

type Filter = "All" | Priority;
const FILTERS: Filter[] = ["All", ...PRIORITIES];

export const ProspectListMobile = () => {
  const { companies, dealByCompany, isPending } = useProspects();
  const stageLabel = useStageLabel();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const counts = Object.fromEntries(
    FILTERS.map((f) => [
      f,
      f === "All"
        ? companies.length
        : companies.filter((c) => priorityOf(c) === f).length,
    ]),
  );
  const q = query.trim().toLowerCase();
  const visible = companies.filter(
    (c) =>
      (filter === "All" || priorityOf(c) === filter) &&
      (!q ||
        c.name.toLowerCase().includes(q) ||
        (c.address ?? "").toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)),
  );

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
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium",
                filter === f
                  ? "border-foreground bg-foreground text-background"
                  : "border-border",
              )}
            >
              {f} <span className="tabular-nums opacity-70">{counts[f]}</span>
            </button>
          ))}
        </div>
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
