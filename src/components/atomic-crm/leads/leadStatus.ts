import type { Company, LeadStatus } from "../types";

export type LeadStatusOption = {
  value: LeadStatus;
  label: string;
  /** What the status means at the door, shown under the label. */
  hint: string;
  /** Marker colour only; the label always carries the meaning. Shades meet 3:1 on white. */
  dot: string;
};

export const LEAD_STATUSES: LeadStatusOption[] = [
  {
    value: "green",
    label: "Green",
    hint: "Ready to buy",
    dot: "bg-green-700",
  },
  {
    value: "warm",
    label: "Warm",
    hint: "Interested, follow up",
    dot: "bg-orange-600",
  },
  {
    value: "yellow",
    label: "Yellow",
    hint: "Talked, not ready yet",
    dot: "bg-yellow-700",
  },
];

const RANK: Record<LeadStatus, number> = { green: 0, warm: 1, yellow: 2 };

export const leadStatusOption = (
  value: LeadStatus | null | undefined,
): LeadStatusOption | undefined =>
  LEAD_STATUSES.find((option) => option.value === value);

/** Green first, then warm, then yellow, then businesses you have not rated yet. */
export const byLeadStatus = (
  a: Pick<Company, "lead_status">,
  b: Pick<Company, "lead_status">,
): number =>
  (a.lead_status ? RANK[a.lead_status] : 3) -
  (b.lead_status ? RANK[b.lead_status] : 3);
