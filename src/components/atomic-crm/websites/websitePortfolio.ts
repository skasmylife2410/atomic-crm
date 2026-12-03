import type { Identifier } from "ra-core";

import type { Website, WebsiteStatus } from "../types";
import { websiteKindGroups, websiteKindLabel } from "./websiteKinds";
import {
  websiteStatus,
  websiteStatusChoices,
  websiteStatusLabel,
  websiteStatusRank,
} from "./websiteStatuses";

export type WebsiteGroupBy = "business" | "status" | "type" | "none";

// "active" is every site that is not archived.
export type WebsiteStatusFilter = "active" | WebsiteStatus;

export type WebsiteGroup = {
  key: string;
  label: string;
  companyId?: Identifier;
  websites: Website[];
};

export type CompanyNames = ReadonlyMap<Identifier, string>;

export const OWN_SITES_LABEL = "Your own sites";
export const NO_BUSINESS_LABEL = "No business yet";
export const UNKNOWN_BUSINESS_LABEL = "Business";

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

export const websiteHost = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const companyName = (website: Website, companyNames: CompanyNames) =>
  website.company_id != null ? companyNames.get(website.company_id) : undefined;

const matchesStatus = (website: Website, filter: WebsiteStatusFilter) =>
  filter === "active"
    ? websiteStatus(website) !== "archived"
    : websiteStatus(website) === filter;

// Every word typed must appear somewhere: name, link, notes, business, status
// or type, so "nails live" finds the live Sexy Nails site.
const matchesQuery = (
  website: Website,
  query: string,
  companyNames: CompanyNames,
) => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = fold(
    [
      website.name,
      website.url,
      website.description,
      companyName(website, companyNames),
      websiteStatusLabel(websiteStatus(website)),
      websiteKindLabel(website.kind),
    ]
      .filter(Boolean)
      .join(" "),
  );
  return words.every((word) => haystack.includes(word));
};

export const filterWebsites = (
  websites: Website[],
  { query, status }: { query: string; status: WebsiteStatusFilter },
  companyNames: CompanyNames,
) =>
  websites.filter(
    (website) =>
      matchesStatus(website, status) &&
      matchesQuery(website, query, companyNames),
  );

export const countWebsitesByStatus = (websites: Website[]) => {
  const counts: Record<WebsiteStatusFilter, number> = {
    active: 0,
    live: 0,
    preview: 0,
    draft: 0,
    archived: 0,
  };
  for (const website of websites) {
    const status = websiteStatus(website);
    counts[status] += 1;
    if (status !== "archived") counts.active += 1;
  }
  return counts;
};

// Live sites first inside a group, then by the order they came in (newest first).
const byStatus = (websites: Website[]) =>
  [...websites].sort(
    (a, b) =>
      websiteStatusRank(websiteStatus(a)) - websiteStatusRank(websiteStatus(b)),
  );

const groupByBusiness = (
  websites: Website[],
  companyNames: CompanyNames,
): WebsiteGroup[] => {
  const own = websites.filter((website) => website.kind === "own");
  const unassigned = websites.filter(
    (website) => website.kind !== "own" && website.company_id == null,
  );
  const byCompany = new Map<Identifier, Website[]>();
  for (const website of websites) {
    if (website.kind === "own" || website.company_id == null) continue;
    byCompany.set(website.company_id, [
      ...(byCompany.get(website.company_id) ?? []),
      website,
    ]);
  }
  const companyGroups = [...byCompany.entries()]
    .map(([companyId, sites]) => ({
      key: `company-${companyId}`,
      label: companyNames.get(companyId) ?? UNKNOWN_BUSINESS_LABEL,
      companyId,
      websites: byStatus(sites),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return [
    { key: "own", label: OWN_SITES_LABEL, websites: byStatus(own) },
    ...companyGroups,
    { key: "none", label: NO_BUSINESS_LABEL, websites: byStatus(unassigned) },
  ].filter((group) => group.websites.length > 0);
};

export const groupWebsites = (
  websites: Website[],
  groupBy: WebsiteGroupBy,
  companyNames: CompanyNames,
): WebsiteGroup[] => {
  switch (groupBy) {
    case "business":
      return groupByBusiness(websites, companyNames);
    case "status":
      return websiteStatusChoices
        .map(({ id, name }) => ({
          key: id,
          label: name,
          websites: websites.filter((website) => websiteStatus(website) === id),
        }))
        .filter((group) => group.websites.length > 0);
    case "type":
      return websiteKindGroups
        .map(({ id, name }) => ({
          key: id,
          label: name,
          websites: byStatus(websites.filter((website) => website.kind === id)),
        }))
        .filter((group) => group.websites.length > 0);
    case "none":
      return websites.length > 0
        ? [{ key: "all", label: "All sites", websites: byStatus(websites) }]
        : [];
  }
};

export const countBusinesses = (websites: Website[]) =>
  new Set(
    websites
      .filter((website) => website.kind !== "own" && website.company_id != null)
      .map((website) => website.company_id),
  ).size;
