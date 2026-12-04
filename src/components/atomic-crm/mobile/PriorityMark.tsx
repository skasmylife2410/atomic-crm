import { cn } from "@/lib/utils";

import { PRIORITY_LABELS, type Priority } from "./priority";

// Ink only: colour is kept for the lead status, so the two marks are never confused.
const DOT: Record<Exclude<Priority, "Unrated">, string> = {
  Hot: "bg-foreground",
  Warm: "bg-muted-foreground",
  Low: "border border-muted-foreground bg-transparent",
};

/** The research priority as a small mark and a word; nothing when the business has none. */
export const PriorityMark = ({ priority }: { priority: Priority }) => {
  if (priority === "Unrated") return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", DOT[priority])}
      />
      {PRIORITY_LABELS[priority]}
    </span>
  );
};
