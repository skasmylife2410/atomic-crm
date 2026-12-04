import type { Identifier } from "ra-core";

import type { BillingPlan, Payment } from "./types";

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

// Subscription checkouts are stored with a $0 amount (the money arrives on the invoice), so they are left out.
export const PAYMENT_QUERY = {
  pagination: { page: 1, perPage: 200 },
  sort: { field: "paid_at", order: "DESC" as const },
  filter: { "amount_cents@gt": 0 },
};

/** Cents received this calendar month and in total; failed and refunded payments do not count. */
export const paidTotals = (payments: Payment[], now: Date = new Date()) => {
  const paid = payments.filter((p) => p.status === "paid");
  const isThisMonth = (p: Payment) => {
    const d = new Date(p.paid_at ?? p.created_at);
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  };
  const sum = (list: Payment[]) => list.reduce((t, p) => t + p.amount_cents, 0);
  return { thisMonth: sum(paid.filter(isThisMonth)), allTime: sum(paid) };
};
