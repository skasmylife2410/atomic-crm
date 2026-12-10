import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

import { CallButton } from "../calling/CallButton";
import { CallMark, WebsiteMark } from "../calling/CallMarks";
import { LeadDot } from "../leads/LeadStatusPicker";
import type { Company } from "../types";
import { PriorityMark } from "./PriorityMark";
import { priorityOf, summaryOf } from "./priority";

/** One business in the phone list: who it is, where it stands, and a call button. */
export const ProspectRow = ({
  company,
  stage,
  isDemoReady,
}: {
  company: Company;
  /** Where it stands in the pipeline, when that is worth a line. */
  stage?: string;
  /** A demo is built for it and has not been sent. */
  isDemoReady: boolean;
}) => (
  <li className="flex items-center gap-2 py-3">
    <Link
      to={`/companies/${company.id}/show`}
      className="flex min-w-0 flex-1 items-center gap-2"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{company.name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {summaryOf(company) || company.city}
        </div>
        <div className="mt-1 flex items-center gap-3 overflow-hidden whitespace-nowrap">
          <LeadDot status={company.lead_status} />
          <PriorityMark priority={priorityOf(company)} />
          <WebsiteMark company={company} />
          <CallMark company={company} />
          {isDemoReady ? (
            <span className="text-xs font-semibold">Demo ready</span>
          ) : null}
          {stage ? (
            <span className="truncate text-xs text-muted-foreground">
              {stage}
            </span>
          ) : null}
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
    <CallButton company={company} />
  </li>
);
