import { Copy, Mail } from "lucide-react";
import { useNotify } from "ra-core";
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

import type { Company } from "../types";
import {
  BATCH_SIZE,
  batchesOf,
  mailtoFor,
  recipientsOf,
} from "./emailCampaign";

const FIELD =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-base";

const leftOutNote = (count: number) =>
  count === 1
    ? "1 in this list has no email address and is left out."
    : `${count} in this list have no email address and are left out.`;

/**
 * Write one email to every business in a list. It opens in the mail app with
 * the addresses in BCC, in batches, so it goes out from the owner's own
 * address and lands in their Sent folder.
 */
export const EmailBusinessesDialog = ({
  companies,
  open,
  onClose,
}: {
  companies: Pick<Company, "name" | "email">[];
  open: boolean;
  onClose: () => void;
}) => {
  const notify = useNotify();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const recipients = recipientsOf(companies);
  const batches = batchesOf(recipients, BATCH_SIZE);
  const withoutEmail = companies.length - recipients.length;

  const copyAddresses = async () => {
    try {
      await navigator.clipboard.writeText(
        recipients.map((r) => r.email).join(", "),
      );
      notify(`${recipients.length} addresses copied`, { type: "info" });
    } catch {
      notify("Could not copy the addresses.", { type: "warning" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Email {recipients.length}{" "}
            {recipients.length === 1 ? "business" : "businesses"}
          </DialogTitle>
          <DialogDescription>
            {withoutEmail > 0
              ? leftOutNote(withoutEmail)
              : "Everyone in this list has an email address."}
          </DialogDescription>
        </DialogHeader>
        {recipients.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add an email address to a business to write to it from here.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm font-medium">
              Subject
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="A website for your business"
                className={cn(FIELD, "h-11")}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Message
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
                placeholder="Hi, I build websites for businesses around 60638…"
                className={FIELD}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Opens in your mail app with the addresses in BCC, so nobody sees
              the others.
              {batches.length > 1
                ? ` ${BATCH_SIZE} per message, ${batches.length} messages.`
                : ""}
            </p>
            <div className="flex flex-col gap-2">
              {batches.map((batch, index) => (
                <a
                  key={index}
                  href={mailtoFor(batch, subject, body)}
                  className={cn(buttonVariants(), "h-11 w-full")}
                >
                  <Mail />
                  {batches.length > 1
                    ? `Open message ${index + 1} of ${batches.length} (${batch.length})`
                    : "Open in mail app"}
                </a>
              ))}
              <Button
                variant="outline"
                className="h-11 w-full"
                onClick={copyAddresses}
              >
                <Copy />
                Copy the addresses
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
