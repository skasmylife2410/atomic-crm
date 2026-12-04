import { ChevronRight, Phone } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

import { leadStatusOption } from "../leads/leadStatus";
import { LeadDot } from "../leads/LeadStatusPicker";
import { summaryOf } from "../mobile/priority";
import { useProspects } from "../mobile/useProspects";
import type { Company } from "../types";
import {
  buildSmartLists,
  firstSmartList,
  type SmartListId,
} from "./dashboardData";
import { Panel, PanelLink } from "./Panel";
import { useOpenTasks } from "./useOpenTasks";

const PAGE = 6;

const placeOf = (c: Company) =>
  summaryOf(c) || [c.address, c.city].filter(Boolean).join(", ");

const CompanyRow = ({
  company,
  showStatus,
}: {
  company: Company;
  // Only where the list mixes statuses; in the Green list every row would say Green.
  showStatus: boolean;
}) => (
  <li className="flex items-center gap-2 px-3 py-2.5">
    <Link
      to={`/companies/${company.id}/show`}
      className="flex min-w-0 flex-1 items-center gap-3"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{company.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {placeOf(company)}
        </div>
      </div>
      {showStatus ? <LeadDot status={company.lead_status} /> : null}
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </Link>
    {company.phone_number ? (
      <a
        href={`tel:${company.phone_number.replace(/[^\d+]/g, "")}`}
        aria-label={`Call ${company.name}`}
        className="grid size-9 shrink-0 place-items-center rounded-full border border-border hover:bg-muted"
      >
        <Phone className="size-4" />
      </a>
    ) : null}
  </li>
);

/** Follow Up Boss–style saved lists: who to work next, grouped by lead status. */
export const SmartLists = () => {
  const { companies, isPending } = useProspects();
  const { data: openTasks = [], isPending: tasksPending } = useOpenTasks();
  const lists = useMemo(
    () => buildSmartLists(companies, openTasks),
    [companies, openTasks],
  );
  const [picked, setPicked] = useState<SmartListId | null>(null);
  const [showAll, setShowAll] = useState(false);

  if (isPending || tasksPending) return null;

  const current =
    lists.find((list) => list.id === (picked ?? firstSmartList(lists))) ??
    lists[0];
  const shown = showAll ? current.companies : current.companies.slice(0, PAGE);

  return (
    <Panel
      id="smart-lists"
      title="Smart lists"
      action={<PanelLink to="/companies">All businesses</PanelLink>}
    >
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {lists.map((list) => {
          const dot = leadStatusOption(
            list.id === "no-next-step" || list.id === "unrated"
              ? null
              : list.id,
          )?.dot;
          return (
            <button
              key={list.id}
              type="button"
              aria-pressed={list.id === current.id}
              onClick={() => {
                setPicked(list.id);
                setShowAll(false);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium",
                list.id === current.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:bg-muted",
              )}
            >
              {dot ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 rounded-full ring-1 ring-background",
                    dot,
                  )}
                />
              ) : null}
              {list.label}
              <span className="tabular-nums opacity-70">
                {list.companies.length}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">{current.hint}</p>
      {current.companies.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          No businesses in this list.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <ul
            aria-label={current.label}
            className="divide-y divide-border rounded-xl border border-border bg-card"
          >
            {shown.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                showStatus={current.id === "no-next-step"}
              />
            ))}
          </ul>
          {current.companies.length > PAGE ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="self-center text-sm underline underline-offset-4 hover:no-underline"
            >
              {showAll ? "Show fewer" : `Show all ${current.companies.length}`}
            </button>
          ) : null}
        </div>
      )}
    </Panel>
  );
};
