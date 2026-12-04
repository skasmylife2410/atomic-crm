import { useNotify, useUpdate } from "ra-core";
import { Link } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import type { Company } from "../types";

type Flag = "do_not_call" | "do_not_email";

const FLAGS: { field: Flag; label: string; hint: string }[] = [
  {
    field: "do_not_call",
    label: "Do not call",
    hint: "Owner asked, or wrong number",
  },
  {
    field: "do_not_email",
    label: "Do not email",
    hint: "Asked to stop emails",
  },
];

const checkedOn = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

/** Where the number stands with the National Do Not Call Registry, in plain words. */
const RegistryLine = ({ company }: { company: Company }) => {
  const isMobile = useIsMobile();
  if (!(company.phone_number ?? "").trim()) {
    return <p className="text-sm text-muted-foreground">No phone number.</p>;
  }
  if (company.on_dnc_registry == null) {
    return (
      <p className="text-sm text-muted-foreground">
        Not checked against the Do Not Call list yet.{" "}
        <Link
          to={isMobile ? "/settings" : "/settings/dnc"}
          className="underline underline-offset-4 hover:no-underline"
        >
          Check in Settings
        </Link>
      </p>
    );
  }
  const when = company.dnc_checked_at
    ? ` · checked ${checkedOn(company.dnc_checked_at)}`
    : "";
  return (
    <p
      className={cn(
        "text-sm",
        company.on_dnc_registry ? "font-medium" : "text-muted-foreground",
      )}
    >
      {company.on_dnc_registry
        ? "On the Do Not Call list"
        : "Not on the Do Not Call list"}
      {when}
    </p>
  );
};

/** The owner's own do-not-call and do-not-email lists, one tap each, and the registry result. */
export const CallingSection = ({ company }: { company: Company }) => {
  const notify = useNotify();
  const [update, { isPending }] = useUpdate();

  const toggle = (field: Flag) => {
    const next = !company[field];
    const label = FLAGS.find((flag) => flag.field === field)!.label;
    update(
      "companies",
      { id: company.id, data: { [field]: next }, previousData: company },
      {
        onSuccess: () =>
          notify(next ? `Marked ${label.toLowerCase()}` : `${label} cleared`, {
            type: "info",
          }),
        onError: () =>
          notify("Could not save that. Try again.", { type: "error" }),
      },
    );
  };

  return (
    <section className="flex flex-col gap-2" aria-labelledby="calling">
      <h3 id="calling" className="text-sm font-semibold">
        Calling
      </h3>
      <RegistryLine company={company} />
      <div className="grid grid-cols-2 gap-2">
        {FLAGS.map((flag) => {
          const selected = Boolean(company[flag.field]);
          return (
            <button
              key={flag.field}
              type="button"
              disabled={isPending}
              aria-pressed={selected}
              onClick={() => toggle(flag.field)}
              className={cn(
                "flex min-h-14 flex-col items-start justify-center gap-0.5 rounded-lg border px-3 py-2 text-left",
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border",
              )}
            >
              <span className="text-sm font-semibold">{flag.label}</span>
              <span
                className={cn(
                  "text-xs leading-tight",
                  selected ? "text-background/80" : "text-muted-foreground",
                )}
              >
                {flag.hint}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
