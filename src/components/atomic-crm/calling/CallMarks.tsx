import { PhoneOff } from "lucide-react";

import type { Company } from "../types";
import { canCall, hasWebsite } from "./callCheck";

/** "No website" is the opening for a sale, so it is the mark that stands out; a site is quieter. */
export const WebsiteMark = ({
  company,
}: {
  company: Pick<Company, "website">;
}) =>
  hasWebsite(company) ? (
    <span className="text-xs text-muted-foreground">Has site</span>
  ) : (
    <span className="text-xs font-medium">No website</span>
  );

/** Shown only when the number must not be dialed; the business page says why. */
export const CallMark = ({
  company,
}: {
  company: Pick<Company, "phone_number" | "do_not_call" | "on_dnc_registry">;
}) =>
  canCall(company) || !(company.phone_number ?? "").trim() ? null : (
    <span className="inline-flex items-center gap-1 text-xs font-medium">
      <PhoneOff className="size-3" aria-hidden="true" />
      Do not call
    </span>
  );
