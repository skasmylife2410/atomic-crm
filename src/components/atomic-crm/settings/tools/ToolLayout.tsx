import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A titled block inside a tool: hairline border, no shadow. */
export const ToolPanel = ({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) => (
  <section className={cn("rounded-xl border bg-card", className)}>
    {title || actions ? (
      <div
        className={cn(
          "flex flex-wrap items-start justify-between gap-3 px-4 py-3",
          children ? "border-b" : null,
        )}
      >
        <div className="min-w-0 flex-1">
          {title ? <h3 className="font-medium">{title}</h3> : null}
          {description ? (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
        ) : null}
      </div>
    ) : null}
    {children}
  </section>
);

export const ToolMessage = ({ children }: { children: ReactNode }) => (
  <p className="px-4 py-6 text-center text-sm text-muted-foreground">
    {children}
  </p>
);

// Colour marks the state; the words next to it always say it too.
export const StateDot = ({
  state,
}: {
  state: "good" | "warning" | "bad" | "idle";
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-block size-2 shrink-0 rounded-full",
      state === "good" && "bg-green-700 dark:bg-green-500",
      state === "warning" && "bg-amber-700 dark:bg-amber-400",
      state === "bad" && "bg-red-700 dark:bg-red-400",
      state === "idle" && "border border-muted-foreground",
    )}
  />
);
