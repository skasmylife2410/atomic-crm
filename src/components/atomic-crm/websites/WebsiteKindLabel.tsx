import { cn } from "@/lib/utils";
import type { WebsiteKind } from "../types";

// Colour is only a marker: the word always carries the meaning.
export const WebsiteKindLabel = ({ kind }: { kind: WebsiteKind }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
    <span
      aria-hidden="true"
      className={cn(
        "size-2 rounded-full",
        kind === "client" ? "bg-green-700" : "border border-foreground",
      )}
    />
    {kind === "client" ? "Client site" : "Sample"}
  </span>
);
