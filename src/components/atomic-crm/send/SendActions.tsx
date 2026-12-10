import { Copy, Mail, MessageSquare, Share2 } from "lucide-react";
import { useNotify } from "ra-core";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { isEmailAddress } from "../billing/defaultRecipient";
import { mailHref, smsHref } from "../interactions/interactionKinds";
import type { SendPackage } from "./sendPackage";

const canShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

/** The ways out: text first, then email, share and copy. `onSent` fires for the ones that send. */
export const SendActions = ({
  pkg,
  phone,
  email,
  shareTitle,
  onSent,
}: {
  /** Null while there is nothing complete to send; the buttons then wait. */
  pkg: SendPackage | null;
  /** Filled into the text message when the number may be texted. */
  phone: string;
  email: string;
  shareTitle: string;
  onSent: (kind: "text" | "email") => void;
}) => {
  const notify = useNotify();

  const copy = async () => {
    if (!pkg) return;
    try {
      await navigator.clipboard.writeText(pkg.link);
      notify("Link copied", { type: "info" });
    } catch {
      notify("Could not copy. Press and hold the link to copy it.", {
        type: "warning",
      });
    }
  };

  const share = async () => {
    if (!pkg) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: pkg.message.replace(pkg.link, "").trim(),
        url: pkg.link,
      });
      onSent("text");
    } catch {
      // The share sheet was closed: nothing went out.
    }
  };

  if (!pkg) {
    return (
      <Button className="h-12 w-full text-base" disabled>
        <MessageSquare />
        Text it
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <a
        className={cn(buttonVariants(), "h-12 w-full text-base")}
        href={smsHref(phone, pkg.message)}
        onClick={() => onSent("text")}
      >
        <MessageSquare />
        Text it
      </a>
      <div
        className={cn("grid gap-2", canShare() ? "grid-cols-3" : "grid-cols-2")}
      >
        {isEmailAddress(email) ? (
          <a
            className={cn(buttonVariants({ variant: "outline" }), "h-11")}
            href={mailHref(email.trim(), pkg.email.subject, pkg.email.body)}
            onClick={() => onSent("email")}
          >
            <Mail />
            Email it
          </a>
        ) : (
          <Button variant="outline" className="h-11" disabled>
            <Mail />
            Email it
          </Button>
        )}
        {canShare() ? (
          <Button variant="outline" className="h-11" onClick={share}>
            <Share2 />
            Share
          </Button>
        ) : null}
        <Button variant="outline" className="h-11" onClick={copy}>
          <Copy />
          Copy link
        </Button>
      </div>
    </div>
  );
};
