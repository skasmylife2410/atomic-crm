import { useGetList, useGetOne } from "ra-core";
import { useId, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { businessName, type PriceListId } from "../billing/billingUtils";
import { previewEmail } from "../billing/offerEmails";
import { SendPanel } from "../billing/SendPanel";
import type { Company, Deal, Website } from "../types";
import { previewLinkFor, previewMessage } from "./previewLinks";

const COUNTRIES: { id: PriceListId; name: string; detail: string }[] = [
  { id: "main", name: "US", detail: "Dollars · English" },
  { id: "co", name: "Colombia", detail: "Pesos · Spanish" },
];

/**
 * Shares a demo site with a "See plans" button over it. The billing country comes first:
 * it decides the prices, the currency and the language of the plans and the message.
 */
export const ShareWithPlansDialog = ({
  website,
  open,
  onClose,
}: {
  website: Website;
  open: boolean;
  onClose: () => void;
}) => {
  const [list, setList] = useState<PriceListId | null>(null);
  const countryId = useId();
  const companyId = website.company_id ?? null;
  const { data: company } = useGetOne<Company>(
    "companies",
    { id: companyId ?? "" },
    { enabled: open && companyId != null },
  );
  // The business's most recent open deal, so paying from the preview marks it won.
  const { data: deals } = useGetList<Deal>(
    "deals",
    {
      pagination: { page: 1, perPage: 1 },
      sort: { field: "created_at", order: "DESC" },
      filter: { company_id: companyId, "archived_at@is": null },
    },
    { enabled: open && companyId != null },
  );

  const close = () => {
    setList(null);
    onClose();
  };
  const businessOf = (dealName?: string) =>
    dealName ? businessName(dealName) : company?.name;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share with plans</DialogTitle>
          <DialogDescription>
            They see {website.name} with a small “See plans” button. They pick a
            plan and sign by paying, without leaving the site.
          </DialogDescription>
        </DialogHeader>
        <div
          role="group"
          aria-labelledby={countryId}
          className="flex flex-col gap-1.5"
        >
          <span id={countryId} className="text-sm font-medium">
            Billing country
          </span>
          <div className="grid grid-cols-2 gap-2">
            {COUNTRIES.map((country) => (
              <button
                key={country.id}
                type="button"
                aria-pressed={list === country.id}
                onClick={() => setList(country.id)}
                className={cn(
                  "flex flex-col items-start rounded-md border px-3 py-2 text-left transition-colors",
                  list === country.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-input hover:bg-muted",
                )}
              >
                <span className="text-sm font-semibold">{country.name}</span>
                <span
                  className={cn(
                    "text-xs",
                    list === country.id
                      ? "text-background/80"
                      : "text-muted-foreground",
                  )}
                >
                  {country.detail}
                </span>
              </button>
            ))}
          </div>
        </div>
        {list ? (
          <SendPanel
            enabled={open}
            defaultDealId={deals?.[0]?.id}
            companyId={companyId}
            linkFor={(dealId, dealName) =>
              previewLinkFor(website.url, dealId, businessOf(dealName), list)
            }
            messageFor={(link, dealName) =>
              previewMessage(link, dealName ?? company?.name, list)
            }
            emailFor={(link, dealName) =>
              previewEmail(link, dealName ?? company?.name, list)
            }
            missing="Only Killer Design demo sites can be shared with plans."
            shareTitle={website.name}
            openLabel="Open preview"
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Pick where the business pays to get its link.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
};
