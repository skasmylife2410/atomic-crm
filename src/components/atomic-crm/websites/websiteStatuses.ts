import type { Website, WebsiteStatus } from "../types";

// In the order the statuses are shown and sorted.
export const websiteStatusChoices: { id: WebsiteStatus; name: string }[] = [
  { id: "live", name: "Live" },
  { id: "preview", name: "Preview" },
  { id: "draft", name: "In progress" },
  { id: "archived", name: "Archived" },
];

export const DEFAULT_WEBSITE_STATUS: WebsiteStatus = "preview";

// Sites saved before statuses existed (or cached offline from then) have none.
export const websiteStatus = (website: Pick<Website, "status">) =>
  website.status ?? DEFAULT_WEBSITE_STATUS;

export const websiteStatusLabel = (status: WebsiteStatus) =>
  websiteStatusChoices.find((choice) => choice.id === status)?.name ??
  "Preview";

export const websiteStatusRank = (status: WebsiteStatus) =>
  websiteStatusChoices.findIndex((choice) => choice.id === status);

// Colour only marks the status; the word next to it carries the meaning.
// Deep shades on light surfaces and bright ones on dark keep each dot at 3:1.
export const websiteStatusDotClass: Record<WebsiteStatus, string> = {
  live: "bg-green-700 dark:bg-green-500",
  preview: "bg-blue-700 dark:bg-blue-400",
  draft: "bg-amber-700 dark:bg-amber-400",
  archived: "border border-muted-foreground",
};
