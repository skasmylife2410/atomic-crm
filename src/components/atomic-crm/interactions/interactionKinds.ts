import { Footprints, Mail, MessageSquare, Phone } from "lucide-react";
import type { ComponentType } from "react";

import type { Company, InteractionKind } from "../types";

export type Outcome = { value: string; label: string };

export const KINDS: {
  value: InteractionKind;
  label: string;
  /** Past tense for the timeline: "You called Glam Nails". */
  verb: string;
  question: string;
  Icon: ComponentType<{ className?: string }>;
}[] = [
  {
    value: "call",
    label: "Call",
    verb: "called",
    question: "How did the call go?",
    Icon: Phone,
  },
  {
    value: "text",
    label: "Text",
    verb: "texted",
    question: "What did you text?",
    Icon: MessageSquare,
  },
  {
    value: "email",
    label: "Email",
    verb: "emailed",
    question: "What did you email?",
    Icon: Mail,
  },
  {
    value: "visit",
    label: "Visit",
    verb: "visited",
    question: "How did the visit go?",
    Icon: Footprints,
  },
];

export const kindOption = (kind: InteractionKind) =>
  KINDS.find((k) => k.value === kind) ?? KINDS[0];

const NOT_INTERESTED: Outcome = {
  value: "not_interested",
  label: "Not interested",
};
const INTERESTED: Outcome = { value: "interested", label: "Interested" };
const CALL_BACK: Outcome = { value: "call_back", label: "Call back later" };

export const OUTCOMES: Record<InteractionKind, Outcome[]> = {
  call: [
    { value: "reached", label: "Talked to them" },
    { value: "no_answer", label: "No answer" },
    { value: "voicemail", label: "Left a voicemail" },
    CALL_BACK,
    INTERESTED,
    NOT_INTERESTED,
    { value: "wrong_number", label: "Wrong number" },
  ],
  text: [
    { value: "sent", label: "Sent" },
    { value: "replied", label: "They replied" },
    INTERESTED,
    NOT_INTERESTED,
  ],
  email: [
    { value: "sent", label: "Sent" },
    { value: "replied", label: "They replied" },
    { value: "bounced", label: "Bounced" },
    INTERESTED,
    NOT_INTERESTED,
  ],
  visit: [
    { value: "owner", label: "Talked to the owner" },
    { value: "staff", label: "Owner not there, talked to staff" },
    { value: "closed", label: "Closed when I came" },
    { value: "left_card", label: "Left a card" },
    INTERESTED,
    NOT_INTERESTED,
    { value: "sold", label: "Sold" },
  ],
};

export const outcomeLabel = (kind: InteractionKind, outcome?: string | null) =>
  OUTCOMES[kind].find((o) => o.value === outcome)?.label ?? null;

/** Digits only, so the phone's Messages app opens on the right thread. */
export const smsHref = (phone: string, body?: string) => {
  const digits = phone.replace(/[^\d+]/g, "");
  return body
    ? `sms:${digits}?&body=${encodeURIComponent(body)}`
    : `sms:${digits}`;
};

export const mailHref = (email: string, subject?: string, body?: string) => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${email}${query ? `?${query}` : ""}`;
};

/** Directions to the door, by name and address, in the phone's maps app. */
export const mapsUrl = (
  c: Pick<Company, "name" | "address" | "city" | "state_abbr" | "zipcode">,
) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [c.name, c.address, c.city, c.state_abbr, c.zipcode]
      .filter(Boolean)
      .join(", "),
  )}`;
