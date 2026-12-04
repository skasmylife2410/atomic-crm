import type { Identifier } from "ra-core";

import type { Company } from "../types";
import { phoneDigits } from "./callCheck";
import type { RegistryScan } from "./registryFile";

type Scrubbable = Pick<Company, "id" | "phone_number">;

/** The ten-digit numbers of every business, to look for in the registry file. */
export const wantedNumbers = (companies: Scrubbable[]): Set<string> =>
  new Set(
    companies.flatMap((company) => {
      const digits = phoneDigits(company.phone_number);
      return digits ? [digits] : [];
    }),
  );

export interface ScrubPlan {
  /** On the registry. */
  listedIds: Identifier[];
  /** In a covered area code and not on the registry. */
  clearIds: Identifier[];
  /** With a number in an area code the files did not cover. */
  skipped: number;
  checkedAt: string;
}

/** Which businesses to mark listed or clear after a scan; the rest stay as they were. */
export const planScrub = (
  companies: Scrubbable[],
  scan: RegistryScan,
  checkedAt: string,
): ScrubPlan => {
  const plan: ScrubPlan = {
    listedIds: [],
    clearIds: [],
    skipped: 0,
    checkedAt,
  };
  for (const company of companies) {
    const digits = phoneDigits(company.phone_number);
    if (!digits) continue;
    if (scan.listed.has(digits)) plan.listedIds.push(company.id);
    else if (scan.areaCodes.has(digits.slice(0, 3)))
      plan.clearIds.push(company.id);
    else plan.skipped += 1;
  }
  return plan;
};

export interface ScrubSummary {
  withNumber: number;
  checked: number;
  listed: number;
  /** Has a number but was never checked. */
  unchecked: number;
  lastCheckedAt?: string;
}

/** Where the registry check stands across the businesses. */
export const scrubSummary = (
  companies: Pick<
    Company,
    "phone_number" | "on_dnc_registry" | "dnc_checked_at"
  >[],
): ScrubSummary => {
  const withNumber = companies.filter((c) => (c.phone_number ?? "").trim());
  const checked = withNumber.filter((c) => c.on_dnc_registry != null);
  const dates = checked
    .map((c) => c.dnc_checked_at)
    .filter((date): date is string => Boolean(date))
    .sort();
  return {
    withNumber: withNumber.length,
    checked: checked.length,
    listed: checked.filter((c) => c.on_dnc_registry).length,
    unchecked: withNumber.length - checked.length,
    lastCheckedAt: dates[dates.length - 1],
  };
};
