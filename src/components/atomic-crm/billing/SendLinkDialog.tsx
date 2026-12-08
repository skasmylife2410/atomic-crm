import type { Identifier } from "ra-core";

import { paymentLinkFor, paymentMessage, planSummary } from "./billingUtils";
import { paymentEmail } from "./offerEmails";
import { SendDialog } from "./SendDialog";
import type { BillingPlan } from "./types";

/** Sends the Stripe payment link of one plan. */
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
}) => (
  <SendDialog
    open={open}
    onClose={onClose}
    dealId={dealId}
    title={`Send the ${plan.label} payment link`}
    description={planSummary(plan)}
    linkFor={(deal) => paymentLinkFor(plan, deal)}
    messageFor={(link, dealName) => paymentMessage(plan, link, dealName)}
    emailFor={(link, dealName) => paymentEmail(plan, link, dealName)}
    missing="This plan has no Stripe payment link yet."
    shareTitle={`${plan.label} website plan`}
    openLabel="Pay here now"
  />
);
