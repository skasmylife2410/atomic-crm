import { Copy, ExternalLink, MessageSquare, Share2 } from "lucide-react";
import { useGetList, useGetOne, useNotify, type Identifier } from "ra-core";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import type { Deal } from "../types";
import { paymentLinkFor, paymentMessage, planSummary } from "./billingUtils";
import type { BillingPlan } from "./types";

const DEAL_QUERY = {
  pagination: { page: 1, perPage: 500 },
  sort: { field: "name", order: "ASC" as const },
  filter: { "archived_at@is": null },
};

export const SendLinkDialog = ({
  plan,
  open,
  onClose,
  dealId,
}: {
  plan: BillingPlan;
  open: boolean;
  onClose: () => void;
  dealId?: Identifier;
}) => {
  const notify = useNotify();
  const [selected, setSelected] = useState<string>(
    dealId != null ? String(dealId) : "",
  );
  const { data: deals } = useGetList<Deal>("deals", DEAL_QUERY, {
    enabled: open && dealId == null,
  });
  const { data: deal } = useGetOne<Deal>(
    "deals",
    { id: selected },
    { enabled: open && selected !== "" },
  );
  const link = paymentLinkFor(plan, selected || null);
  const message = link ? paymentMessage(plan, link, deal?.name) : "";

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      notify("Payment link copied", { type: "info" });
    } catch {
      notify("Could not copy. Press and hold the link to copy it.", {
        type: "warning",
      });
    }
  };
  const share = async () => {
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${plan.label} website plan`,
          url: link,
        });
      } catch {
        // The person closed the share sheet; nothing to do.
      }
    } else {
      await copy();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Send the {plan.label} payment link</DialogTitle>
          <DialogDescription>{planSummary(plan)}</DialogDescription>
        </DialogHeader>
        {!plan.payment_link_url ? (
          <p className="text-sm text-muted-foreground">
            This plan has no Stripe payment link yet.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {dealId == null ? (
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Which business?
                <select
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="">Not linked to a deal</option>
                  {deals?.map((deal) => (
                    <option key={deal.id} value={String(deal.id)}>
                      {deal.name.replace(/^Website – /, "")}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-normal text-muted-foreground">
                  Linking it marks that deal as won when they pay.
                </span>
              </label>
            ) : null}
            <p className="break-all rounded-md bg-muted p-3 text-xs">{link}</p>
            <div className="grid grid-cols-2 gap-2">
              <a
                className={cn(buttonVariants(), "w-full")}
                href={`sms:?&body=${encodeURIComponent(message)}`}
              >
                <MessageSquare />
                Text it
              </a>
              <Button variant="outline" onClick={share}>
                <Share2 />
                Share
              </Button>
              <Button variant="outline" onClick={copy}>
                <Copy />
                Copy link
              </Button>
              <a
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                href={link ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink />
                Pay here now
              </a>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
