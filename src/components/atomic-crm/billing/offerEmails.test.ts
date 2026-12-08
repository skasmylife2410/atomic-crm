import { describe, expect, it } from "vitest";

import { defaultRecipient, isEmailAddress } from "./defaultRecipient";
import { offerEmail, paymentEmail, previewEmail } from "./offerEmails";
import type { BillingPlan } from "./types";

const STARTER: BillingPlan = {
  id: "starter-12",
  label: "Starter · 12 months",
  setup_cents: 0,
  monthly_cents: 3900,
  yearly_cents: null,
  payment_link_url: "https://buy.stripe.com/test_starter",
  sort: 1,
  active: true,
};

describe("offer emails", () => {
  it("emails the US offer in English with the link on its own line", () => {
    const mail = offerEmail("LINK", "Website – Lupita's Bakery");
    expect(mail.subject).toBe("Lupita's Bakery website: your plans");
    expect(mail.body).toContain("\n\nLINK\n\n");
    expect(mail.body).toMatch(/^Hello,/);
  });

  it("emails Colombia in Spanish", () => {
    const mail = offerEmail("LINK", "Website – Taller Luna", "co");
    expect(mail.subject).toBe("Página web de Taller Luna: sus planes");
    expect(mail.body).toMatch(/^Hola:/);
    expect(mail.body).toContain("al pagar, firma el contrato");
  });

  it("names the plan and what it costs in a payment link email", () => {
    const mail = paymentEmail(STARTER, "LINK", "Website – Lupita's Bakery");
    expect(mail.subject).toBe("Lupita's Bakery website: Starter · 12 months");
    expect(mail.body).toContain("$39/mo, nothing down");
  });

  it("points a preview email at the See plans button", () => {
    expect(previewEmail("LINK", "Thayra Romo").body).toContain("“See plans”");
    expect(previewEmail("LINK", "Thayra Romo", "co").body).toContain(
      "«Ver planes»",
    );
  });
});

describe("defaultRecipient", () => {
  it("uses the business email first", () => {
    expect(
      defaultRecipient(
        { email: " owner@shop.com " },
        { email_jsonb: [{ email: "maria@gmail.com", type: "Work" }] },
      ),
    ).toEqual({ email: "owner@shop.com", optedOut: false });
  });

  it("falls back to the deal's contact", () => {
    expect(
      defaultRecipient(
        { email: "" },
        { email_jsonb: [{ email: "maria@gmail.com", type: "Work" }] },
      ),
    ).toEqual({ email: "maria@gmail.com", optedOut: false });
  });

  it("leaves the address empty for a business that asked not to get emails", () => {
    expect(
      defaultRecipient({ email: "owner@shop.com", do_not_email: true }),
    ).toEqual({ email: "", optedOut: true });
  });

  it("tells a real address from a typo", () => {
    expect(isEmailAddress("owner@shop.com")).toBe(true);
    expect(isEmailAddress("owner@shop")).toBe(false);
    expect(isEmailAddress("")).toBe(false);
  });
});
