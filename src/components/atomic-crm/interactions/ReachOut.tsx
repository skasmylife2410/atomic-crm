import {
  Footprints,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PhoneOff,
} from "lucide-react";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  CALL_LABELS,
  callVerdict,
  canCall,
  telHref,
} from "../calling/callCheck";
import type { Company, InteractionKind } from "../types";
import { mailHref, mapsUrl, smsHref } from "./interactionKinds";
import { LogInteractionSheet } from "./LogInteractionSheet";

const ACTION = "h-11";

const Blocked = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <span
    role="img"
    aria-label={label}
    className={cn(
      buttonVariants({ variant: "outline" }),
      ACTION,
      "border-dashed text-muted-foreground",
    )}
  >
    {children}
  </span>
);

/**
 * Every way to reach a business, one tap each. Call, Text and Email open the
 * phone's own apps and then ask how it went, so the touch lands on the
 * timeline without a second thought. Map opens directions; Log records a
 * visit.
 */
export const ReachOut = ({ company }: { company: Company }) => {
  const [logging, setLogging] = useState<InteractionKind | null>(null);
  const verdict = callVerdict(company);
  const phone = (company.phone_number ?? "").trim();
  const email = (company.email ?? "").trim();
  const callable = canCall(company);
  // Texts count as calls under the Do Not Call rules, so the same check gates both.
  const textable = callable;
  const emailable = Boolean(email) && !company.do_not_email;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {callable ? (
          <a
            className={cn(buttonVariants(), ACTION)}
            href={telHref(phone)}
            onClick={() => setLogging("call")}
          >
            <Phone />
            Call
          </a>
        ) : verdict === "no-number" ? (
          <Blocked label="No number">
            <PhoneOff />
            No number
          </Blocked>
        ) : (
          <Blocked label={CALL_LABELS[verdict]}>
            <PhoneOff />
            Do not call
          </Blocked>
        )}
        {textable ? (
          <a
            className={cn(buttonVariants({ variant: "outline" }), ACTION)}
            href={smsHref(phone)}
            onClick={() => setLogging("text")}
          >
            <MessageSquare />
            Text
          </a>
        ) : (
          <Blocked label={phone ? "Do not text" : "No number"}>
            <MessageSquare />
            Text
          </Blocked>
        )}
        {emailable ? (
          <a
            className={cn(buttonVariants({ variant: "outline" }), ACTION)}
            href={mailHref(email)}
            onClick={() => setLogging("email")}
          >
            <Mail />
            Email
          </a>
        ) : (
          <Blocked label={email ? "Do not email" : "No email address"}>
            <Mail />
            Email
          </Blocked>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <a
          className={cn(buttonVariants({ variant: "outline" }), ACTION)}
          href={mapsUrl(company)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin />
          Map
        </a>
        {company.website ? (
          <a
            className={cn(buttonVariants({ variant: "outline" }), ACTION)}
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Globe />
            Site
          </a>
        ) : (
          <Blocked label="No website">
            <Globe />
            No site
          </Blocked>
        )}
        <button
          type="button"
          className={cn(buttonVariants({ variant: "outline" }), ACTION)}
          onClick={() => setLogging("visit")}
        >
          <Footprints />
          Log visit
        </button>
      </div>
      <LogInteractionSheet
        company={company}
        kind={logging}
        onClose={() => setLogging(null)}
      />
    </div>
  );
};
