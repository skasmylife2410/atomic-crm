import { describe, expect, it } from "vitest";

import {
  businessName,
  formatCents,
  groupPlans,
  offerLinkFor,
  offerMessage,
  paymentLinkFor,
  paymentMessage,
  planSummary,
  tilePrice,
  tileTerms,
} from "./billingUtils";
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

  it("describes a prepaid yearly plan by its yearly price", () => {
    const yearly = {
      ...plan,
      setup_cents: 0,
      monthly_cents: 0,
      yearly_cents: 39000,
    };
    expect(planSummary(yearly)).toBe("$390 for the year");
    expect(tilePrice(yearly)).toBe("$390/yr");
  });

  const row = (id: string, label: string, extra: Partial<BillingPlan>) => ({
    ...plan,
    id,
    label,
    setup_cents: 0,
    monthly_cents: 3900,
    yearly_cents: null,
    ...extra,
  });
  const starterRows = [
    row("starter-12", "Starter · 12 months", {}),
    row("starter-m2m", "Starter · month to month", { setup_cents: 9900 }),
    row("starter-year", "Starter · yearly", {
      monthly_cents: 0,
      yearly_cents: 39000,
    }),
  ];

  it("groups the three ways to pay for a plan into one tile", () => {
    const groups = groupPlans([
      ...starterRows,
      row("professional-12", "Professional · 12 months", {}),
    ]);
    expect(groups.map((g) => g.name)).toEqual(["Starter", "Professional"]);
    expect(Object.keys(groups[0].modes).sort()).toEqual(["12", "m2m", "year"]);
    expect(groups[0].modes.year?.id).toBe("starter-year");
  });

  it("keeps a row without a way-to-pay suffix as its own tile", () => {
    const groups = groupPlans([row("bare-bones", "Bare Bones", {})]);
    expect(groups).toHaveLength(1);
    expect(groups[0].name).toBe("Bare Bones");
    expect(groups[0].modes["12"]?.id).toBe("bare-bones");
  });

  it("shows the monthly price, the setup fee, or the free months on a tile", () => {
    const [starter] = groupPlans(starterRows);
    const text = (mode: "12" | "m2m" | "year") =>
      Object.values(tileTerms(starter, mode)).join("");
    expect(tilePrice(starterRows[0])).toBe("$39/mo");
    expect(text("12")).toBe("$0 setup · 12-month plan");
    expect(tileTerms(starter, "m2m").mark).toBe("$99");
    expect(text("m2m")).toBe("+ $99 one-time setup");
    expect(tileTerms(starter, "year").mark).toBe("2 months free");
  });

  it("says only paid yearly when the yearly price is not a whole number of free months", () => {
    const [starter] = groupPlans([
      starterRows[0],
      { ...starterRows[2], yearly_cents: 40000 },
    ]);
    expect(Object.values(tileTerms(starter, "year")).join("")).toBe(
      "Paid yearly",
    );
  });

  it("names the business from the deal in the payment text", () => {
    expect(
      paymentMessage(plan, "https://pay.test/x", "Website – Lupita's Bakery"),
    ).toBe(
      "Lupita's Bakery website – Básico ($500 today + $49/mo). Pay securely here: https://pay.test/x",
    );
    expect(paymentMessage(plan, "https://pay.test/x")).toBe(
      "Your website – Básico ($500 today + $49/mo). Pay securely here: https://pay.test/x",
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

  it("shows the customer the business name without the deal prefix", () => {
    expect(businessName("Website – Lupita's Bakery")).toBe("Lupita's Bakery");
    expect(businessName("Taller Luna")).toBe("Taller Luna");
    expect(businessName(null)).toBe("");
  });

  it("builds the offer page link for a deal, readable by the offer page", () => {
    // Act
    const link = offerLinkFor(42, "Website – Lupita's Bakery & Café");

    // Assert: the offer page reads `d` and `b` back with URLSearchParams.
    const params = new URL(link).searchParams;
    expect(link.startsWith("https://design.coversmart.io/offer?")).toBe(true);
    expect(params.get("d")).toBe("42");
    expect(params.get("b")).toBe("Lupita's Bakery & Café");
  });

  it("builds a plain offer page link when no deal is chosen", () => {
    expect(offerLinkFor()).toBe("https://design.coversmart.io/offer");
    expect(offerLinkFor("", null)).toBe("https://design.coversmart.io/offer");
  });

  it("tells the customer in the offer text that paying signs the agreement", () => {
    expect(
      offerMessage("https://offer.test/x", "Website – Lupita's Bakery"),
    ).toBe(
      "Lupita's Bakery website – your plans are ready. Pick the one you want here; paying signs the agreement: https://offer.test/x",
    );
    expect(offerMessage("https://offer.test/x")).toBe(
      "Your website – your plans are ready. Pick the one you want here; paying signs the agreement: https://offer.test/x",
    );
  });
});
