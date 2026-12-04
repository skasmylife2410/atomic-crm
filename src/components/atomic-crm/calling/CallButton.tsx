import { Phone, PhoneOff } from "lucide-react";
import { cn } from "@/lib/utils";

import type { Company } from "../types";
import { CALL_LABELS, callVerdict, canCall, telHref } from "./callCheck";

type CallButtonProps = {
  company: Pick<
    Company,
    "name" | "phone_number" | "do_not_call" | "on_dnc_registry"
  >;
  className?: string;
};

/** The round call button of a list row; a struck phone when the number must not be dialed. */
export const CallButton = ({ company, className }: CallButtonProps) => {
  const verdict = callVerdict(company);
  if (verdict === "no-number") return null;
  if (!canCall(company)) {
    return (
      <span
        role="img"
        aria-label={`Do not call ${company.name}`}
        title={CALL_LABELS[verdict]}
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-muted-foreground text-muted-foreground",
          className,
        )}
      >
        <PhoneOff className="size-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <a
      href={telHref(company.phone_number)}
      aria-label={`Call ${company.name}`}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border border-border hover:bg-muted",
        className,
      )}
    >
      <Phone className="size-4" aria-hidden="true" />
    </a>
  );
};
