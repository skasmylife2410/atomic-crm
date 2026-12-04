import { cn } from "@/lib/utils";

import type { Priority } from "./priority";

// Colour is a marker only; the word always carries the meaning. Every shade
// meets 3:1 on white and on the dark surfaces; Warm matches the Warm lead dot.
const DOT: Record<Priority, string> = {
  Hot: "bg-red-600",
  Warm: "bg-orange-600",
  Low: "bg-muted-foreground",
  Unrated: "border border-muted-foreground bg-transparent",
};

export const PriorityMark = ({ priority }: { priority: Priority }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
    <span
      aria-hidden="true"
      className={cn("size-2 rounded-full", DOT[priority])}
    />
    {priority}
  </span>
);
