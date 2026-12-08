import { Copy, ExternalLink, Mail, MessageSquare, Share2 } from "lucide-react";
import { useGetList, useGetOne, useNotify, type Identifier } from "ra-core";
import { useId, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { mailHref } from "../interactions/interactionKinds";
import type { Company, Contact, Deal } from "../types";
import { businessName } from "./billingUtils";
import { defaultRecipient, isEmailAddress } from "./defaultRecipient";
import type { OfferEmail } from "./offerEmails";

const DEAL_QUERY = {
  pagination: { page: 1, perPage: 500 },
  sort: { field: "name", order: "ASC" as const },
  filter: { "archived_at@is": null },
};

export type SendPanelProps = {
  /** Loads the deals and the recipient only while the panel is shown. */
  enabled: boolean;
  /** When set, the link is for this deal and the business picker is hidden. */
  dealId?: Identifier;
  /** The deal picked at first when the business picker is shown. */
  defaultDealId?: Identifier;
  /** Whose email to use when no deal is picked. */
  companyId?: Identifier | null;
  /** The link to send; null when there is nothing to send yet. */
  linkFor: (dealId: string | null, dealName?: string) => string | null;
  /** The text message that carries the link. */
  messageFor: (link: string, dealName?: string) => string;
  /** The email that carries the link. */
  emailFor: (link: string, dealName?: string) => OfferEmail;
  /** Shown in place of the buttons when there is no link. */
  missing: string;
  shareTitle: string;
  openLabel: string;
};

/** The deal picker, the link, and the ways to send it: text, email, share, copy, open. */
export const SendPanel = ({
  enabled,
  dealId,
  defaultDealId,
  companyId,
  linkFor,
  messageFor,
  emailFor,
  missing,
  shareTitle,
  openLabel,
}: SendPanelProps) => {
  const notify = useNotify();
  const emailId = useId();
  const [picked, setPicked] = useState<string | null>(null);
  const [typedEmail, setTypedEmail] = useState<string | null>(null);
  const selected =
    dealId != null
      ? String(dealId)
      : (picked ?? (defaultDealId != null ? String(defaultDealId) : ""));

  const { data: deals } = useGetList<Deal>("deals", DEAL_QUERY, {
    enabled: enabled && dealId == null,
  });
  const { data: deal } = useGetOne<Deal>(
    "deals",
    { id: selected },
    { enabled: enabled && selected !== "" },
  );
  // useGetOne keeps the last deal while the next one loads; only trust the one that is selected.
  const current = deal && String(deal.id) === selected ? deal : undefined;
  const dealName = current?.name;

  const recipientCompanyId = selected ? current?.company_id : companyId;
  const contactId = selected ? current?.contact_ids?.[0] : undefined;
  const { data: company } = useGetOne<Company>(
    "companies",
    { id: recipientCompanyId ?? "" },
    { enabled: enabled && recipientCompanyId != null },
  );
  const { data: contact } = useGetOne<Contact>(
    "contacts",
    { id: contactId ?? "" },
    { enabled: enabled && contactId != null && !company?.email },
  );
  const recipient = defaultRecipient(company, contact);
  const email = typedEmail ?? recipient.email;

  const link = linkFor(selected || null, dealName);
  const message = link ? messageFor(link, dealName) : "";
  const mail = link ? emailFor(link, dealName) : null;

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

  if (!link) return <p className="text-sm text-muted-foreground">{missing}</p>;

  return (
    <div className="flex flex-col gap-4">
      {dealId == null ? (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Which business?
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal"
            value={selected}
            onChange={(e) => {
              setPicked(e.target.value);
              setTypedEmail(null);
            }}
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
      <div className="flex flex-col gap-1.5 border-t pt-4">
        <label htmlFor={emailId} className="text-sm font-medium">
          Email to
        </label>
        <div className="flex gap-2">
          <Input
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="name@business.com"
            value={email}
            onChange={(e) => setTypedEmail(e.target.value)}
          />
          {mail && isEmailAddress(email) ? (
            <a
              className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
              href={mailHref(email.trim(), mail.subject, mail.body)}
            >
              <Mail />
              Email it
            </a>
          ) : (
            <Button variant="outline" className="shrink-0" disabled>
              <Mail />
              Email it
            </Button>
          )}
        </div>
        {recipient.optedOut ? (
          <span className="text-xs text-muted-foreground">
            This business asked not to get emails.
          </span>
        ) : !recipient.email && typedEmail == null ? (
          <span className="text-xs text-muted-foreground">
            No email on file. Type one to send it.
          </span>
        ) : null}
      </div>
    </div>
  );
};
