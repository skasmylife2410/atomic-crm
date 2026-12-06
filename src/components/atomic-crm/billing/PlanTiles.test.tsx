import { useState } from "react";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import { PlanTiles } from "./PlanTiles";
import type { BillingPlan } from "./types";

const row = (
  id: string,
  label: string,
  extra: Partial<BillingPlan> = {},
): BillingPlan => ({
  id,
  label,
  setup_cents: 0,
  monthly_cents: 3900,
  yearly_cents: null,
  payment_link_url: `https://buy.stripe.com/test_${id}`,
  sort: 1,
  active: true,
  ...extra,
});

const PLANS = [
  row("starter-12", "Starter · 12 months"),
  row("starter-m2m", "Starter · month to month", { setup_cents: 9900 }),
  row("starter-year", "Starter · yearly", {
    monthly_cents: 0,
    yearly_cents: 39000,
  }),
  row("professional-12", "Professional · 12 months", { monthly_cents: 7900 }),
  row("professional-m2m", "Professional · month to month", {
    monthly_cents: 7900,
    setup_cents: 19900,
  }),
  row("professional-year", "Professional · yearly", {
    monthly_cents: 0,
    yearly_cents: 79000,
  }),
];

// Shows which plan the Send link button handed over, the way the send dialog would.
const Harness = () => {
  const [sent, setSent] = useState<BillingPlan | null>(null);
  return (
    <>
      <PlanTiles plans={PLANS} onSend={setSent} />
      <output>{sent ? `Sending ${sent.label}` : "Nothing sent"}</output>
    </>
  );
};

describe("PlanTiles", () => {
  it("shows one tile per plan with the $0 setup price first", async () => {
    // Arrange
    await render(<Harness />);

    // Assert
    await expect
      .element(page.getByRole("heading", { name: /^Starter/ }))
      .toBeVisible();
    await expect.element(page.getByText("$39/mo")).toBeVisible();
    await expect.element(page.getByText("$79/mo")).toBeVisible();
    await expect.element(page.getByText("Most popular")).toBeVisible();
    await expect.element(page.getByText("1-page website")).toBeVisible();
  });

  it("switches every tile to the yearly price and sends the yearly link", async () => {
    // Arrange
    await render(<Harness />);

    // Act
    await page.getByRole("button", { name: "Yearly" }).click();
    await page
      .getByRole("button", { name: "Send Starter payment link" })
      .click();

    // Assert
    await expect.element(page.getByText("$390/yr")).toBeVisible();
    await expect.element(page.getByText("$790/yr")).toBeVisible();
    await expect
      .element(page.getByText("Sending Starter · yearly"))
      .toBeVisible();
  });

  it("shows the one-time setup fee month to month", async () => {
    // Arrange
    await render(<Harness />);

    // Act
    await page.getByRole("button", { name: "Month to month" }).click();

    // Assert
    await expect.element(page.getByText("$99", { exact: true })).toBeVisible();
    await expect.element(page.getByText("$199", { exact: true })).toBeVisible();
  });
});
