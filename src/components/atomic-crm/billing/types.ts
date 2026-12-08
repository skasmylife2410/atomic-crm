import type { Identifier } from "ra-core";

export type BillingPlan = {
  id: string;
  label: string;
  setup_cents: number;
  monthly_cents: number;
  /** Set on prepaid yearly plans, which have no setup or monthly fee. */
  yearly_cents?: number | null;
  payment_link_url: string | null;
  sort: number;
  active: boolean;
  /** Lowercase ISO code of the plan's prices: "usd" or "cop". */
  currency?: string;
  /** Which price list the plan belongs to: "main" (US) or "co" (Colombia). */
  price_list?: string;
};

export type Payment = {
  id: Identifier;
  paid_at: string | null;
  created_at: string;
  kind: "first_payment" | "monthly" | "one_time";
  status: "paid" | "failed" | "refunded";
  amount_cents: number;
  currency: string;
  customer_name: string | null;
  customer_email: string | null;
  plan_id: string | null;
  deal_id: Identifier | null;
  /** The full name the customer typed at checkout to sign the service agreement. */
  signed_name?: string | null;
};
