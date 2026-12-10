import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildCompany, buildDeal, StoryWrapper } from "@/test/StoryWrapper";

import type { BillingPlan, Payment } from "./types";

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const plan = (extra: Partial<BillingPlan> & { id: string }): BillingPlan => ({
  label: "Starter · 12 months",
  setup_cents: 0,
  monthly_cents: 3900,
  yearly_cents: null,
  payment_link_url: `https://buy.stripe.com/test_${extra.id}`,
  sort: 1,
  active: true,
  currency: "usd",
  price_list: "main",
  ...extra,
});

const payment: Payment = {
  id: 1,
  paid_at: yesterday,
  created_at: yesterday,
  kind: "first_payment",
  status: "paid",
  amount_cents: 7900,
  currency: "usd",
  customer_name: "Taller Luna",
  customer_email: null,
  plan_id: "professional-12",
  deal_id: 3,
};

// The stock pipeline: a business that was sent something sits in "Proposal Sent".
const data = {
  billing_plans: [
    plan({ id: "starter-12" }),
    plan({
      id: "starter-m2m",
      label: "Starter · month to month",
      setup_cents: 9900,
      sort: 2,
    }),
    plan({
      id: "co-starter-12",
      monthly_cents: 7900000,
      sort: 41,
      currency: "cop",
      price_list: "co",
    }),
  ],
  companies: [
    buildCompany({ id: 1, name: "Glam Nails" }),
    buildCompany({ id: 2, name: "Loop Barbers" }),
    buildCompany({ id: 3, name: "Taller Luna" }),
  ],
  deals: [
    buildDeal({ id: 1, company_id: 1, name: "Glam Nails" }),
    buildDeal({
      id: 2,
      company_id: 2,
      name: "Loop Barbers",
      stage: "proposal-sent",
    }),
    buildDeal({ id: 3, company_id: 3, name: "Taller Luna", stage: "won" }),
  ],
  interactions: [
    {
      id: 1,
      company_id: 2,
      sales_id: 0,
      kind: "text" as const,
      outcome: "sent",
      note: "Sent all plans",
      date: yesterday,
    },
  ],
  payments: [payment],
  websites: [
    {
      id: 1,
      name: "Glam Nails demo",
      url: "https://glam-nails.skasmylife2410.workers.dev",
      kind: "sample" as const,
      status: "preview" as const,
      company_id: 1,
      created_at: "2026-12-01T10:00:00.000Z",
    },
  ],
};

const renderBilling = () =>
  render(
    <StoryWrapper initialEntries={["/payments"]} data={data}>
      {null}
    </StoryWrapper>,
  );

const section = (name: RegExp) =>
  page.getByRole("heading", { level: 2, name }).element().closest("section")!;

describe("Billing on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("sorts every business into who owes, who is next and who paid", async () => {
    // Act
    const screen = await renderBilling();

    // Assert
    await expect
      .element(screen.getByRole("heading", { level: 1, name: "Billing" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("heading", { name: /Waiting to pay/ }))
      .toBeVisible();
    await expect
      .poll(() => section(/Waiting to pay/).textContent)
      .toContain("Sent yesterday");
    expect(section(/Waiting to pay/).textContent).toContain("Loop Barbers");
    expect(section(/Ready to send/).textContent).toContain("Glam Nails");
    await expect
      .element(screen.getByRole("link", { name: "Taller Luna" }))
      .toBeVisible();
    expect(section(/^Paid/).textContent).toContain("First payment");
    expect(screen.getByText(/all time/).element().textContent).toContain(
      "$79 all time",
    );
  });

  it("opens the Send screen on the business whose demo is ready", async () => {
    // Arrange
    const screen = await renderBilling();

    // Act
    await screen.getByRole("button", { name: "Send to Glam Nails" }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send to Glam Nails" }))
      .toBeVisible();
  });

  it("sends again to a business that has not paid", async () => {
    // Arrange
    const screen = await renderBilling();

    // Act
    await screen
      .getByRole("button", { name: "Send again to Loop Barbers" })
      .click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send to Loop Barbers" }))
      .toBeVisible();
  });

  it("lists each plan with every way to pay, in dollars or pesos", async () => {
    // Arrange
    const screen = await renderBilling();
    const prices = screen.getByRole("group", { name: "Price list" });

    // Assert
    await expect.element(screen.getByText("$39/mo").first()).toBeVisible();
    await expect
      .element(screen.getByText("$0 setup · 12-month plan"))
      .toBeVisible();
    await expect
      .element(screen.getByText("+ $99 one-time setup"))
      .toBeVisible();

    // Act
    await prices.getByRole("button", { name: "Colombia" }).click();

    // Assert: pesos have no month to month.
    await expect.element(screen.getByText("COP 79,000/mo")).toBeVisible();
    expect(screen.getByText("+ $99 one-time setup").query()).toBeNull();
  });

  it("starts the Send screen on the plan whose link was picked", async () => {
    // Arrange
    const screen = await renderBilling();

    // Act
    await screen
      .getByRole("button", {
        name: "Send Starter · month to month payment link",
      })
      .click();
    await screen.getByRole("button", { name: /^Glam Nails/ }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send to Glam Nails" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("radio", { name: /One plan/ }))
      .toBeChecked();
    await expect
      .element(screen.getByRole("combobox", { name: "Which plan" }))
      .toHaveValue("starter-m2m");
  });
});
