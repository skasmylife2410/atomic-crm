import type { ReactNode } from "react";
import { CoreAdminContext } from "ra-core";
import fakeDataProvider from "ra-data-fakerest";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import { withSupabaseFilterAdapter } from "../providers/fakerest/internal/supabaseAdapter";
import { PlanCards } from "./PlanCards";

const DATA = {
  billing_plans: [
    {
      id: "starter-12",
      label: "Starter · 12 months",
      setup_cents: 0,
      monthly_cents: 3900,
      yearly_cents: null,
      payment_link_url: "https://buy.stripe.com/test_starter",
      sort: 1,
      active: true,
    },
    {
      id: "co-starter-12",
      label: "Starter · 12 months",
      setup_cents: 0,
      monthly_cents: 7900000,
      yearly_cents: null,
      payment_link_url: "https://buy.stripe.com/test_co_12",
      sort: 61,
      active: true,
      currency: "cop",
      price_list: "co",
    },
    {
      id: "co-starter-year",
      label: "Starter · Yearly",
      setup_cents: 0,
      monthly_cents: 0,
      yearly_cents: 79000000,
      payment_link_url: "https://buy.stripe.com/test_co_year",
      sort: 62,
      active: true,
      currency: "cop",
      price_list: "co",
    },
  ],
  companies: [{ id: 5, name: "Lupita's Bakery", email: "lupita@bakery.com" }],
  deals: [
    {
      id: 42,
      name: "Website – Lupita's Bakery",
      archived_at: null,
      company_id: 5,
      contact_ids: [],
    },
    { id: 43, name: "Website – Taller Luna", archived_at: null },
    { id: 44, name: "Website – Closed Shop", archived_at: "2026-01-01" },
  ],
};

const Wrapper = ({ children }: { children: ReactNode }) => (
  <CoreAdminContext
    dataProvider={withSupabaseFilterAdapter(fakeDataProvider(DATA))}
  >
    {children}
  </CoreAdminContext>
);

const OFFER = "https://design.coversmart.io/offer";

describe("PlanCards: send all plans", () => {
  it("offers one link with every plan for the deal being viewed", async () => {
    // Arrange
    await render(<PlanCards dealId={42} />, { wrapper: Wrapper });

    // Act
    await page.getByRole("button", { name: "Send all plans" }).click();

    // Assert
    await expect
      .element(page.getByRole("heading", { name: "Send all plans" }))
      .toBeVisible();
    await expect
      .element(page.getByText(`${OFFER}?d=42&b=Lupita%27s+Bakery`))
      .toBeVisible();
    // On the deal itself there is no business to pick.
    await expect
      .element(page.getByRole("combobox", { name: /Which business/ }))
      .not.toBeInTheDocument();
  });

  it("puts the offer link and the signing note in the text message", async () => {
    // Arrange
    await render(<PlanCards dealId={42} />, { wrapper: Wrapper });

    // Act
    await page.getByRole("button", { name: "Send all plans" }).click();
    await expect
      .element(page.getByText(`${OFFER}?d=42&b=Lupita%27s+Bakery`))
      .toBeVisible();

    // Assert
    const href = page
      .getByRole("link", { name: "Text it" })
      .element()
      .getAttribute("href");
    expect(decodeURIComponent(href ?? "")).toBe(
      `sms:?&body=Lupita's Bakery website – your plans are ready. Pick the one you want here; paying signs the agreement: ${OFFER}?d=42&b=Lupita%27s+Bakery`,
    );
  });

  it("emails the offer to the deal's business by default", async () => {
    // Arrange
    await render(<PlanCards dealId={42} />, { wrapper: Wrapper });

    // Act
    await page.getByRole("button", { name: "Send all plans" }).click();

    // Assert
    await expect
      .element(page.getByLabelText("Email to"))
      .toHaveValue("lupita@bakery.com");
    const href = page
      .getByRole("link", { name: "Email it" })
      .element()
      .getAttribute("href");
    expect(decodeURIComponent(href ?? "")).toContain(
      "mailto:lupita@bakery.com?subject=Lupita's Bakery website: your plans",
    );
  });

  it("ties the offer to the business picked on the Billing page", async () => {
    // Arrange
    await render(<PlanCards />, { wrapper: Wrapper });
    await page.getByRole("button", { name: "Send all plans" }).click();
    await expect.element(page.getByText(OFFER, { exact: true })).toBeVisible();

    // Act
    await page
      .getByRole("combobox", { name: /Which business/ })
      .selectOptions("Taller Luna");

    // Assert
    await expect
      .element(page.getByText(`${OFFER}?d=43&b=Taller+Luna`))
      .toBeVisible();
    // Archived deals are not offered.
    await expect
      .element(page.getByRole("option", { name: "Closed Shop" }))
      .not.toBeInTheDocument();
  });

  it("still sends a single plan's payment link from its tile", async () => {
    // Arrange
    await render(<PlanCards dealId={42} />, { wrapper: Wrapper });

    // Act
    await page
      .getByRole("button", { name: "Send Starter payment link" })
      .click();

    // Assert
    await expect
      .element(
        page.getByText(
          "https://buy.stripe.com/test_starter?client_reference_id=deal-42",
        ),
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "Pay here now" }))
      .toBeVisible();
  });

  it("sends the Colombia plans in Spanish, in pesos, with no month to month", async () => {
    // Arrange
    await render(<PlanCards dealId={42} />, { wrapper: Wrapper });
    await expect
      .element(page.getByRole("button", { name: "Send Starter payment link" }))
      .toBeVisible();

    // Act
    await page.getByRole("button", { name: "Colombia" }).click();

    // Assert: the same plan, in pesos, paid over 12 months or yearly only.
    await expect.element(page.getByText(/^COP.79,000\/mo$/)).toBeVisible();
    await expect.element(page.getByText("$39/mo")).not.toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: "Yearly" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Month to month" }))
      .not.toBeInTheDocument();

    // Act
    await page.getByRole("button", { name: "Send all plans" }).click();

    // Assert: the offer link opens the Colombia list and the text is in Spanish.
    const link = `${OFFER}?d=42&b=Lupita%27s+Bakery&l=co`;
    await expect.element(page.getByText(link)).toBeVisible();
    const href = page
      .getByRole("link", { name: "Text it" })
      .element()
      .getAttribute("href");
    expect(decodeURIComponent(href ?? "")).toBe(
      `sms:?&body=Página web de Lupita's Bakery: sus planes están listos. Escoja el que quiera aquí; al pagar, firma el contrato: ${link}`,
    );
  });
});
