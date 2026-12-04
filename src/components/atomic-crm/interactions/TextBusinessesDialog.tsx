import { Check, Copy, MessageSquare } from "lucide-react";
import { useCreate, useGetIdentity, useNotify } from "ra-core";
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

import { canCall, phoneDigits } from "../calling/callCheck";
import type { Company } from "../types";
import { smsHref } from "./interactionKinds";
import {
  DEFAULT_TEXT,
  fillTemplate,
  firstNameOf,
  textRecipientsOf,
} from "./templates";

type Recipient = Pick<
  Company,
  "id" | "name" | "phone_number" | "do_not_call" | "on_dnc_registry"
>;

const FIELD =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-base";

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/**
 * One message, sent one business at a time from the owner's own phone. Each
 * tap opens the Messages app with the number and the text filled in, with the
 * business name dropped into `{business}`, and logs the text on the timeline.
 */
export const TextBusinessesDialog = ({
  companies,
  open,
  onClose,
}: {
  companies: Recipient[];
  open: boolean;
  onClose: () => void;
}) => {
  const notify = useNotify();
  const { identity } = useGetIdentity();
  const [create] = useCreate();
  const [message, setMessage] = useState(DEFAULT_TEXT);
  const [sent, setSent] = useState<Set<Recipient["id"]>>(new Set());
  const recipients = textRecipientsOf(companies, canCall);
  const blocked = companies.filter(
    (c) => (c.phone_number ?? "").trim() && !canCall(c),
  ).length;
  const withoutNumber = companies.length - recipients.length - blocked;
  const notes = [
    withoutNumber > 0
      ? `${plural(withoutNumber, "has", "have")} no number.`
      : null,
    blocked > 0 ? `${blocked} must not be called, so not texted either.` : null,
  ].filter(Boolean);
  const me = firstNameOf(identity?.fullName);

  const bodyFor = (company: Recipient) =>
    fillTemplate(message, { business: company.name, me });

  const logText = (company: Recipient) => {
    setSent((prev) => new Set(prev).add(company.id));
    create("interactions", {
      data: {
        company_id: company.id,
        sales_id: identity?.id,
        kind: "text",
        outcome: "sent",
        note: bodyFor(company),
        date: new Date().toISOString(),
      },
    });
  };

  const copyNumbers = async () => {
    try {
      await navigator.clipboard.writeText(
        recipients
          .map((r) => phoneDigits(r.phone_number) ?? r.phone_number)
          .join(", "),
      );
      notify(`${recipients.length} numbers copied`, { type: "info" });
    } catch {
      notify("Could not copy the numbers.", { type: "warning" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Text {plural(recipients.length, "business", "businesses")}
          </DialogTitle>
          <DialogDescription>
            {notes.length > 0
              ? notes.join(" ")
              : "Everyone in this list has a number that is clear to text."}
          </DialogDescription>
        </DialogHeader>
        {recipients.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add a phone number to a business to text it from here.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Message
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className={FIELD}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              {"{business}"} becomes the business name and {"{me}"} your first
              name. Each tap opens your Messages app with the text filled in, so
              it goes from your own number.
            </p>
            <ul className="divide-y divide-border rounded-lg border">
              {recipients.map((company) => (
                <li
                  key={company.id}
                  className="flex items-center gap-3 px-3 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {company.name}
                  </span>
                  {sent.has(company.id) ? (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Check className="size-3.5" aria-hidden="true" />
                      Sent
                    </span>
                  ) : null}
                  <a
                    href={smsHref(company.phone_number, bodyFor(company))}
                    onClick={() => logText(company)}
                    aria-label={`Text ${company.name}`}
                    className={cn(
                      buttonVariants({
                        variant: sent.has(company.id) ? "ghost" : "outline",
                        size: "sm",
                      }),
                    )}
                  >
                    <MessageSquare />
                    Text
                  </a>
                </li>
              ))}
            </ul>
            <Button
              variant="outline"
              className="h-11 w-full"
              onClick={copyNumbers}
            >
              <Copy />
              Copy the numbers
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
