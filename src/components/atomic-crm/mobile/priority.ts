import type { Company } from "../types";

/** Research priority, as the prospector writes it into the first line of the description. */
export type Priority = "Hot" | "Warm" | "Low" | "Unrated";

export const PRIORITIES: Priority[] = ["Hot", "Warm", "Low", "Unrated"];

/** What the app shows; "Warm" stays out so it cannot be read as the Warm lead status. */
export const PRIORITY_LABELS: Record<Priority, string> = {
  Hot: "High",
  Warm: "Medium",
  Low: "Low",
  Unrated: "Unrated",
};

// Both the stored words and the shown ones are accepted at the start of a description.
const WORDS: Record<string, Priority> = {
  Hot: "Hot",
  High: "Hot",
  Warm: "Warm",
  Medium: "Warm",
  Low: "Low",
};

const RANK: Record<Priority, number> = { Hot: 0, Warm: 1, Low: 2, Unrated: 3 };

const firstLineParts = (description?: string | null): string[] =>
  (description ?? "")
    .split("\n")[0]
    .split("·")
    .map((part) => part.trim());

/** Imported prospects carry their priority as the first word of the description ("Hot · No site found · …"). */
export const priorityOf = (company: Pick<Company, "description">): Priority =>
  WORDS[firstLineParts(company.description)[0]] ?? "Unrated";

export const byPriorityThenName = (
  a: Pick<Company, "description" | "name">,
  b: Pick<Company, "description" | "name">,
): number =>
  RANK[priorityOf(a)] - RANK[priorityOf(b)] || a.name.localeCompare(b.name);

/** The research line after the priority, e.g. "No site found · 4.7★ (661 Google reviews) · Nail salon". */
export const summaryOf = (company: Pick<Company, "description">): string => {
  const parts = firstLineParts(company.description);
  return WORDS[parts[0]] ? parts.slice(1).join(" · ") : "";
};
