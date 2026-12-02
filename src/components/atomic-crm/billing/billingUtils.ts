import type { Identifier } from "ra-core";

import type { BillingPlan } from "./types";

export const formatCents = (cents: number, currency = "usd") =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });

export const planSummary = (plan: BillingPlan) => {
  const monthly = `${formatCents(plan.monthly_cents)}/mo`;
  return plan.setup_cents > 0
    ? `${formatCents(plan.setup_cents)} today + ${monthly}`
    : `${monthly}, nothing down`;
};

/** Stripe ties the checkout back to the deal through client_reference_id. */
export const paymentLinkFor = (
  plan: BillingPlan,
  dealId?: Identifier | null,
) => {
  if (!plan.payment_link_url) return null;
  if (dealId == null || dealId === "") return plan.payment_link_url;
  const url = new URL(plan.payment_link_url);
  url.searchParams.set("client_reference_id", `deal-${dealId}`);
  return url.toString();
};
