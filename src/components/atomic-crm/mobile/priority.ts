import type { Company } from "../types";

export type Priority = "Hot" | "Warm" | "Low" | "Unrated";

export const PRIORITIES: Priority[] = ["Hot", "Warm", "Low", "Unrated"];

const RANK: Record<Priority, number> = { Hot: 0, Warm: 1, Low: 2, Unrated: 3 };

/** Imported prospects carry their priority as the first word of the description ("Hot · No site found · …"). */
export const priorityOf = (company: Pick<Company, "description">): Priority => {
  const first = (company.description ?? "").split("·")[0].trim();
  return (PRIORITIES as string[]).includes(first)
    ? (first as Priority)
    : "Unrated";
};

export const byPriorityThenName = (
  a: Pick<Company, "description" | "name">,
  b: Pick<Company, "description" | "name">,
): number =>
  RANK[priorityOf(a)] - RANK[priorityOf(b)] || a.name.localeCompare(b.name);

/** The research line after the priority, e.g. "No site found · 4.7★ (661 Google reviews) · Nail salon". */
export const summaryOf = (company: Pick<Company, "description">): string => {
  const firstLine = (company.description ?? "").split("\n")[0];
  const parts = firstLine.split("·").map((p) => p.trim());
  return (PRIORITIES as string[]).includes(parts[0])
    ? parts.slice(1).join(" · ")
    : "";
};
