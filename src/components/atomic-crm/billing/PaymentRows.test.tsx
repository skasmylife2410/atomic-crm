import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import { PaymentRows } from "./PaymentRows";
import type { Payment } from "./types";

const payment = (extra: Partial<Payment>): Payment => ({
  id: 1,
  paid_at: "2026-12-08T15:00:00Z",
  created_at: "2026-12-08T15:00:00Z",
  kind: "first_payment",
  status: "paid",
  amount_cents: 7900,
  currency: "usd",
  customer_name: "Lupita's Bakery",
  customer_email: null,
  plan_id: "professional-12",
  deal_id: null,
  ...extra,
});

describe("PaymentRows", () => {
  it("shows who signed the agreement on the payment they signed with", async () => {
    // Arrange
    await render(
      <PaymentRows
        showDeal={false}
        payments={[
          payment({ id: 1, signed_name: "Maria Lopez" }),
          payment({ id: 2, kind: "monthly", customer_name: "Taller Luna" }),
        ]}
      />,
    );

    // Assert
    await expect
      .element(page.getByText(/First payment · Signed by Maria Lopez/))
      .toBeVisible();
    expect(page.getByText(/Signed by/).elements()).toHaveLength(1);
    await expect.element(page.getByText("$79").first()).toBeVisible();
  });
});
