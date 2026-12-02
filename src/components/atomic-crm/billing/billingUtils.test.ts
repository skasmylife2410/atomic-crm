import { describe, expect, it } from "vitest";

import { formatCents, paymentLinkFor, planSummary } from "./billingUtils";
import type { BillingPlan } from "./types";

const plan: BillingPlan = {
  id: "basico",
  label: "Básico",
  setup_cents: 50000,
  monthly_cents: 4900,
  payment_link_url: "https://buy.stripe.com/test_abc",
  sort: 1,
  active: true,
};

describe("billing utils", () => {
  it("formats whole dollars without cents", () => {
    expect(formatCents(50000)).toBe("$500");
    expect(formatCents(4950)).toBe("$49.50");
  });

  it("describes setup plus monthly, or nothing down", () => {
    expect(planSummary(plan)).toBe("$500 today + $49/mo");
    expect(planSummary({ ...plan, setup_cents: 0, monthly_cents: 9900 })).toBe(
      "$99/mo, nothing down",
    );
  });

  it("adds the deal reference so the payment lands on the right deal", () => {
    expect(paymentLinkFor(plan, 42)).toBe(
      "https://buy.stripe.com/test_abc?client_reference_id=deal-42",
    );
  });

  it("returns the plain link without a deal and nothing without a link", () => {
    expect(paymentLinkFor(plan)).toBe("https://buy.stripe.com/test_abc");
    expect(paymentLinkFor({ ...plan, payment_link_url: null }, 1)).toBeNull();
  });
});
