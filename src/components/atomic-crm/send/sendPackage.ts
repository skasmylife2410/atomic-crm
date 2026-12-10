import type { Identifier } from "ra-core";

import {
  offerLinkFor,
  offerMessage,
  paymentLinkFor,
  paymentMessage,
  type PriceListId,
} from "../billing/billingUtils";
import {
  offerEmail,
  paymentEmail,
  previewEmail,
  type OfferEmail,
} from "../billing/offerEmails";
import type { BillingPlan } from "../billing/types";
import type { Website } from "../types";
import { previewLinkFor, previewMessage } from "../websites/previewLinks";

/** What goes out: the business's demo with the plans over it, the page with every plan, or one plan's payment link. */
export type SendWhat = "demo" | "plans" | "plan";

export type SendPackage = {
  link: string;
  /** The text message that carries the link. */
  message: string;
  email: OfferEmail;
  /** What the business timeline says was sent. */
  note: string;
};

const withList = (note: string, list: PriceListId) =>
  list === "co" ? `${note} (Colombia prices)` : note;

/** The link and the words for one choice, or null while the choice is not complete (no demo, no plan picked, no payment link). */
export const buildSendPackage = ({
  what,
  list,
  demo,
  plan,
  dealId,
  business,
}: {
  what: SendWhat;
  list: PriceListId;
  demo?: Website;
  plan?: BillingPlan;
  dealId?: Identifier | null;
  business?: string | null;
}): SendPackage | null => {
  if (what === "demo") {
    const link = demo ? previewLinkFor(demo.url, dealId, business, list) : null;
    if (!demo || !link) return null;
    return {
      link,
      message: previewMessage(link, business, list),
      email: previewEmail(link, business, list),
      note: withList(`Sent the demo with plans: ${demo.name}`, list),
    };
  }
  if (what === "plan") {
    const link = plan ? paymentLinkFor(plan, dealId) : null;
    if (!plan || !link) return null;
    return {
      link,
      message: paymentMessage(plan, link, business),
      email: paymentEmail(plan, link, business),
      note: `Sent the payment link: ${plan.label}`,
    };
  }
  const link = offerLinkFor(dealId, business, list);
  return {
    link,
    message: offerMessage(link, business, list),
    email: offerEmail(link, business, list),
    note: withList("Sent all plans", list),
  };
};
