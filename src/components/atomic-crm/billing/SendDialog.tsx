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
import { businessName } from "./billingUtils";

const DEAL_QUERY = {
  pagination: { page: 1, perPage: 500 },
  sort: { field: "name", order: "ASC" as const },
  filter: { "archived_at@is": null },
};

export type SendDialogProps = {
  open: boolean;
  onClose: () => void;
  /** When set, the link is for this deal and the business picker is hidden. */
  dealId?: Identifier;
  title: string;
  description: string;
  /** The link to send; null when there is nothing to send yet. */
  linkFor: (dealId: string | null, dealName?: string) => string | null;
  /** The text message that carries the link. */
  messageFor: (link: string, dealName?: string) => string;
  /** Shown in place of the buttons when there is no link. */
  missing: string;
  shareTitle: string;
  openLabel: string;
};

/** Sends a link to a customer by text, share sheet or copy, tied to a deal when one is chosen. */
export const SendDialog = ({
  open,
  onClose,
  dealId,
  title,
  description,
  linkFor,
  messageFor,
  missing,
  shareTitle,
  openLabel,
}: SendDialogProps) => {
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
  // useGetOne keeps the last deal while the next one loads; only trust the one that is selected.
  const dealName = deal && String(deal.id) === selected ? deal.name : undefined;
  const link = linkFor(selected || null, dealName);
  const message = link ? messageFor(link, dealName) : "";

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      notify("Link copied", { type: "info" });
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
        await navigator.share({ title: shareTitle, url: link });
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
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {!link ? (
          <p className="text-sm text-muted-foreground">{missing}</p>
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
                      {businessName(deal.name)}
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
                href={link}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink />
                {openLabel}
              </a>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
