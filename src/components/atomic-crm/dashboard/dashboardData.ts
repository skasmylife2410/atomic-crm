import type { Identifier } from "ra-core";

import { isCallNext } from "../calling/callCheck";
import { LEAD_STATUSES } from "../leads/leadStatus";
import { isDueToday, isOverdue } from "../tasks/tasksPredicate";
import type { Company, Deal, LeadStatus, Task } from "../types";

export type SmartListId = LeadStatus | "call-next" | "no-next-step" | "unrated";

export interface SmartList {
  id: SmartListId;
  label: string;
  hint: string;
  companies: Company[];
}

/**
 * Saved views of the businesses, in the order to work them (Follow Up Boss style):
 * ready to buy, interested, worth a call, rated but with nothing planned, not
 * ready, not rated.
 * Companies keep the order they come in.
 */
export const buildSmartLists = (
  companies: Company[],
  openTasks: Pick<Task, "company_id">[],
): SmartList[] => {
  const planned = new Set<Identifier>(
    openTasks.flatMap((task) =>
      task.company_id != null ? [task.company_id] : [],
    ),
  );
  const byStatus = (value: LeadStatus): SmartList => {
    const option = LEAD_STATUSES.find((s) => s.value === value)!;
    return {
      id: value,
      label: option.label,
      hint: option.hint,
      companies: companies.filter((c) => c.lead_status === value),
    };
  };
  return [
    byStatus("green"),
    byStatus("warm"),
    {
      id: "call-next",
      label: "Call next",
      hint: "No website yet, and the number is clear to call",
      companies: companies.filter(isCallNext),
    },
    {
      id: "no-next-step",
      label: "No next step",
      hint: "Rated, but no follow-up planned",
      companies: companies.filter(
        (c) => c.lead_status != null && !planned.has(c.id),
      ),
    },
    byStatus("yellow"),
    {
      id: "unrated",
      label: "Not rated",
      hint: "Not visited or rated yet",
      companies: companies.filter((c) => c.lead_status == null),
    },
  ];
};

/** The list to open first: the first one with anyone in it. */
export const firstSmartList = (lists: SmartList[]): SmartListId =>
  (lists.find((list) => list.companies.length > 0) ?? lists[0]).id;

/** Open follow-ups due by the end of today, and how many of those are late. */
export const countDue = (tasks: Pick<Task, "due_date">[]) => {
  const overdue = tasks.filter((task) => isOverdue(task.due_date)).length;
  const today = tasks.filter((task) => isDueToday(task.due_date)).length;
  return { due: overdue + today, overdue };
};

export interface StageSummary {
  value: string;
  label: string;
  count: number;
  amount: number;
}

/** Deal count and value per configured stage, in the configured order. */
export const summarizeStages = (
  stages: { value: string; label: string }[],
  deals: Pick<Deal, "stage" | "amount">[],
): StageSummary[] =>
  stages.map(({ value, label }) => {
    const inStage = deals.filter((deal) => deal.stage === value);
    return {
      value,
      label,
      count: inStage.length,
      amount: inStage.reduce((total, deal) => total + (deal.amount ?? 0), 0),
    };
  });

/** "Friday, December 4" */
export const todayLabel = (now: Date = new Date()): string =>
  now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
