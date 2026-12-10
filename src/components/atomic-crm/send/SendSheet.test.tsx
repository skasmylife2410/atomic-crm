import type { ReactNode } from "react";
import { CoreAdminContext } from "ra-core";
import fakeDataProvider from "ra-data-fakerest";
import { beforeEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import { withSupabaseFilterAdapter } from "../providers/fakerest/internal/supabaseAdapter";
import { SendSheet, type SendTarget } from "./SendSheet";

// The stock pipeline is used here: a send moves a card to "Proposal Sent".
const data = () => ({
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
  ],
  companies: [
    {
      id: 7,
      name: "Dorthy's Spa",
      city: "Chicago",
      email: "hola@dorthy.com",
      phone_number: "(773) 555-0101",
      on_dnc_registry: false,
    },
    {
      id: 8,
      name: "Quiet Shop",
      city: "Chicago",
      email: "owner@quiet.com",
      do_not_email: true,
      phone_number: "(773) 555-0102",
      do_not_call: true,
    },
    { id: 9, name: "Don Chuy's Taqueria", city: "Burbank", phone_number: "" },
  ],
  contacts: [],
  deals: [
    {
      id: 12,
      name: "Dorthy's Spa",
      company_id: 7,
      contact_ids: [],
      stage: "opportunity",
      index: 1,
      archived_at: null,
    },
    {
      id: 13,
      name: "Quiet Shop",
      company_id: 8,
      contact_ids: [],
      stage: "opportunity",
      index: 2,
      archived_at: null,
    },
  ],
  websites: [
    {
      id: 1,
      name: "Dorthy's Spa – rose spa",
      url: "https://dorthy-spa.skasmylife2410.workers.dev",
      kind: "sample",
      status: "preview",
      company_id: 7,
      created_at: "2026-12-01",
    },
  ],
  payments: [],
  interactions: [],
});

const authProvider = {
  login: async () => undefined,
  logout: async () => undefined,
  checkAuth: async () => undefined,
  checkError: async () => undefined,
  getPermissions: async () => undefined,
  getIdentity: async () => ({ id: 1, fullName: "Jane Doe" }),
};

const renderSend = (target: SendTarget = {}) => {
  const dataProvider = withSupabaseFilterAdapter(fakeDataProvider(data()));
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <CoreAdminContext dataProvider={dataProvider} authProvider={authProvider}>
      {children}
    </CoreAdminContext>
  );
  return render(<SendSheet target={target} onClose={() => {}} />, {
    wrapper: Wrapper,
  });
};

const PREVIEW = "https://design.coversmart.io/p/dorthy-spa";
const OFFER = "https://design.coversmart.io/offer";

const hrefOf = (name: string) =>
  decodeURIComponent(
    page.getByRole("link", { name }).element().getAttribute("href") ?? "",
  );

describe("Send a website", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("lists the businesses with a demo first and finds the others by search", async () => {
    // Arrange
    await renderSend();

    // Assert
    await expect
      .element(page.getByRole("heading", { name: /Demo ready, not sent/ }))
      .toBeVisible();
    // The demo's name drops the business it already sits under.
    await expect
      .element(page.getByRole("button", { name: "Dorthy's Spa Rose spa" }))
      .toBeVisible();

    // Act
    await page.getByLabelText("Search businesses").fill("taqueria");

    // Assert
    await expect
      .element(page.getByRole("button", { name: /Don Chuy's Taqueria/ }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: /Dorthy's Spa/ }))
      .not.toBeInTheDocument();
  });

  it("sends the demo with plans, tied to the business's card, to its number and email", async () => {
    // Arrange
    await renderSend();

    // Act
    await page.getByRole("button", { name: /Dorthy's Spa/ }).click();

    // Assert
    const link = `${PREVIEW}?d=12&b=Dorthy%27s+Spa`;
    await expect.element(page.getByText(link)).toBeVisible();
    await expect
      .element(page.getByRole("radio", { name: /Their demo, with plans/ }))
      .toBeChecked();
    expect(hrefOf("Text it")).toBe(
      `sms:7735550101?&body=Dorthy's Spa website – here is your preview. Like it? Tap "See plans" to pick a plan: ${link}`,
    );
    await expect
      .element(page.getByLabelText("Email to"))
      .toHaveValue("hola@dorthy.com");
    expect(hrefOf("Email it")).toContain(
      "mailto:hola@dorthy.com?subject=Dorthy's Spa website: your preview",
    );
  });

  it("sends the Colombia prices in Spanish", async () => {
    // Arrange
    await renderSend({ companyId: 7 });

    // Act
    await page.getByRole("button", { name: "Colombia" }).click();

    // Assert
    await expect
      .element(page.getByText(`${PREVIEW}?d=12&b=Dorthy%27s+Spa&l=co`))
      .toBeVisible();
    expect(hrefOf("Text it")).toContain("aquí está la vista previa");
  });

  it("sends every plan, or the payment link of the one plan agreed on", async () => {
    // Arrange
    await renderSend({ companyId: 7 });

    // Act
    await page.getByRole("radio", { name: /All plans/ }).click();

    // Assert
    await expect
      .element(page.getByText(`${OFFER}?d=12&b=Dorthy%27s+Spa`))
      .toBeVisible();

    // Act
    await page.getByRole("radio", { name: /One plan/ }).click();

    // Assert: Stripe ties the payment back to the card.
    await expect
      .element(
        page.getByText(
          "https://buy.stripe.com/test_starter?client_reference_id=deal-12",
        ),
      )
      .toBeVisible();
    expect(hrefOf("Text it")).toContain(
      "Starter · 12 months ($39/mo, nothing down)",
    );
  });

  it("starts on the plan it was opened from, at that plan's prices", async () => {
    // Arrange
    await renderSend({ companyId: 7, planId: "co-starter-12" });

    // Assert
    await expect
      .element(
        page.getByText(
          "https://buy.stripe.com/test_co_12?client_reference_id=deal-12",
        ),
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Colombia" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  it("gives a business that is not in the pipeline a card before giving a link", async () => {
    // Arrange
    await renderSend();

    // Act
    await page.getByRole("button", { name: /Don Chuy's Taqueria/ }).click();

    // Assert: no demo, so all plans go out, tied to the new card.
    await expect
      .element(page.getByText(`${OFFER}?d=14&b=Don+Chuy%27s+Taqueria`))
      .toBeVisible();
    await expect
      .element(page.getByRole("radio", { name: /Their demo/ }))
      .not.toBeInTheDocument();
  });

  it("leaves out the number and the email of a business that asked not to be called or emailed", async () => {
    // Arrange
    await renderSend({ companyId: 8 });

    // Assert
    await expect
      .element(page.getByText(`${OFFER}?d=13&b=Quiet+Shop`))
      .toBeVisible();
    expect(hrefOf("Text it")).toMatch(/^sms:\?&body=/);
    await expect.element(page.getByText(/marked Do not call/)).toBeVisible();
    await expect
      .element(page.getByText("This business asked not to get emails."))
      .toBeVisible();
    await expect.element(page.getByLabelText("Email to")).toHaveValue("");
    await expect
      .element(page.getByRole("button", { name: "Email it" }))
      .toBeDisabled();
  });

  it("saves a send on the business and moves its card to the sent stage", async () => {
    // Arrange
    await renderSend();
    await page.getByRole("button", { name: /Dorthy's Spa/ }).click();

    // Act
    await page.getByRole("link", { name: "Email it" }).click();

    // Assert
    await expect
      .element(
        page.getByText(
          "Saved on the timeline. Dorthy's Spa is now in Proposal Sent.",
        ),
      )
      .toBeVisible();

    // Act: back to the list
    await page.getByRole("button", { name: "Change business" }).click();

    // Assert: it now waits for the payment.
    await expect
      .element(page.getByRole("heading", { name: /Sent, waiting to pay/ }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Dorthy's Spa Sent today" }))
      .toBeVisible();
  });

  it("takes a send back", async () => {
    // Arrange
    await renderSend();
    await page.getByRole("button", { name: /Dorthy's Spa/ }).click();
    await page.getByRole("link", { name: "Email it" }).click();
    await expect.element(page.getByRole("status")).toBeVisible();

    // Act
    await page.getByRole("button", { name: "Undo" }).click();

    // Assert
    await expect.element(page.getByRole("status")).not.toBeInTheDocument();
    await page.getByRole("button", { name: "Change business" }).click();
    await expect
      .element(page.getByRole("button", { name: "Dorthy's Spa Rose spa" }))
      .toBeVisible();
  });

  it("sends plans to someone who is not on the list", async () => {
    // Arrange
    await renderSend();

    // Act
    await page.getByRole("button", { name: "Someone not on the list" }).click();
    await page.getByLabelText("Business name (optional)").fill("Taller Luna");

    // Assert
    await expect
      .element(page.getByText(`${OFFER}?b=Taller+Luna`))
      .toBeVisible();
    await expect
      .element(
        page.getByText("Nothing is saved for someone who is not on the list."),
      )
      .toBeVisible();
  });
});
