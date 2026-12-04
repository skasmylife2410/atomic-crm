import { useNotify, useUpdate } from "ra-core";
import { cn } from "@/lib/utils";

import type { Company, LeadStatus } from "../types";
import { LEAD_STATUSES, leadStatusOption } from "./leadStatus";

interface LeadDotProps {
  status: LeadStatus | null | undefined;
  /** Show "Not rated" when there is no status; otherwise render nothing. */
  showEmpty?: boolean;
}

/** Coloured dot plus the word, so the status never depends on colour alone. */
export const LeadDot = ({ status, showEmpty }: LeadDotProps) => {
  const option = leadStatusOption(status);
  if (!option && !showEmpty) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          option ? option.dot : "border border-muted-foreground",
        )}
      />
      {option ? option.label : "Not rated"}
    </span>
  );
};

interface LeadStatusPickerProps {
  company: Company;
}

/** One tap after the visit: yellow, warm or green. Tap the current one again to clear it. */
export const LeadStatusPicker = ({ company }: LeadStatusPickerProps) => {
  const notify = useNotify();
  const [update, { isPending }] = useUpdate();

  const choose = (value: LeadStatus) => {
    const next = company.lead_status === value ? null : value;
    update(
      "companies",
      {
        id: company.id,
        data: {
          lead_status: next,
          lead_status_at: next ? new Date().toISOString() : null,
        },
        previousData: company,
      },
      {
        onSuccess: () =>
          notify(
            next
              ? `Marked ${leadStatusOption(next)?.label}`
              : "Lead status cleared",
            { type: "info" },
          ),
        onError: () =>
          notify("Could not save the lead status. Try again.", {
            type: "error",
          }),
      },
    );
  };

  return (
    <section className="flex flex-col gap-2" aria-labelledby="lead-status">
      <h3 id="lead-status" className="text-sm font-semibold">
        Lead status
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {LEAD_STATUSES.map((option) => {
          const selected = company.lead_status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={isPending}
              aria-pressed={selected}
              onClick={() => choose(option.value)}
              className={cn(
                "flex min-h-14 flex-col items-start justify-center gap-0.5 rounded-lg border px-3 py-2 text-left",
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border",
              )}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 rounded-full",
                    option.dot,
                    selected && "ring-2 ring-background",
                  )}
                />
                {option.label}
              </span>
              <span
                className={cn(
                  "text-xs leading-tight",
                  selected ? "text-background/80" : "text-muted-foreground",
                )}
              >
                {option.hint}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
