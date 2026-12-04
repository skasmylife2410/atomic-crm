import { canCall, hasWebsite } from "../calling/callCheck";
import { milesBetweenZips } from "../geo/distance";
import type { Company } from "../types";

/** How recently a business was added, in days. */
export const ADDED_PRESETS = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
] as const;

const DAY = 24 * 60 * 60 * 1000;

/**
 * Midnight `days` ago, as an ISO string. Anchored to the day so the filter value
 * stays the same for every render and the toggle button can tell it is active.
 */
export const addedSince = (days: number, now: Date = new Date()): string => {
  const since = new Date(now.getTime() - days * DAY);
  since.setHours(0, 0, 0, 0);
  return since.toISOString();
};

export type WebsiteFilter = "none" | "has";
export type CallingFilter = "ok" | "blocked";

export const WEBSITE_OPTIONS: { value: WebsiteFilter; label: string }[] = [
  { value: "none", label: "No website" },
  { value: "has", label: "Has a website" },
];

export const CALLING_OPTIONS: { value: CallingFilter; label: string }[] = [
  { value: "ok", label: "OK to call" },
  { value: "blocked", label: "Do not call" },
];

export interface ProspectFilter {
  /** Miles from home base; undefined for any distance. */
  miles?: number;
  sector?: string;
  /** Added in the last N days. */
  addedDays?: number;
  website?: WebsiteFilter;
  calling?: CallingFilter;
}

type Filterable = Pick<
  Company,
  | "zipcode"
  | "sector"
  | "created_at"
  | "website"
  | "phone_number"
  | "do_not_call"
  | "on_dnc_registry"
>;

/** Whether a business passes the distance, type, date-added, website and calling filters. */
export const matchesProspectFilter = (
  company: Filterable,
  filter: ProspectFilter,
  homeZipcode: string,
  now: Date = new Date(),
): boolean => {
  if (filter.miles !== undefined) {
    const miles = milesBetweenZips(homeZipcode, company.zipcode);
    if (miles === undefined || miles > filter.miles) return false;
  }
  if (filter.sector && company.sector !== filter.sector) return false;
  if (filter.addedDays !== undefined) {
    if (!company.created_at) return false;
    if (
      new Date(company.created_at) < new Date(addedSince(filter.addedDays, now))
    )
      return false;
  }
  if (filter.website && (filter.website === "has") !== hasWebsite(company))
    return false;
  if (filter.calling && (filter.calling === "ok") !== canCall(company))
    return false;
  return true;
};
