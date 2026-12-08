import type { ReactNode } from "react";
import { CoreAdminContext } from "ra-core";
import fakeDataProvider from "ra-data-fakerest";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import { withSupabaseFilterAdapter } from "../providers/fakerest/internal/supabaseAdapter";
import type { Website } from "../types";
import { ShareWithPlansDialog } from "./ShareWithPlansDialog";

const DATA = {
  companies: [
    { id: 7, name: "Thayra Romo", email: "hola@thayra.co" },
    { id: 8, name: "Quiet Shop", email: "owner@quiet.com", do_not_email: true },
  ],
  contacts: [],
  deals: [
    {
      id: 12,
      name: "Website – Thayra Romo",
      company_id: 7,
      contact_ids: [],
      archived_at: null,
      created_at: "2026-12-01",
    },
  ],
};

const Wrapper = ({ children }: { children: ReactNode }) => (
  <CoreAdminContext
    dataProvider={withSupabaseFilterAdapter(fakeDataProvider(DATA))}
  >
    {children}
  </CoreAdminContext>
);

const site = (companyId: number): Website => ({
  id: 1,
  name: "Los Cachitos",
  url: "https://los-cachitos.skasmylife2410.workers.dev/",
  kind: "sample",
  status: "preview",
  company_id: companyId,
  created_at: "2026-12-01",
});

const PREVIEW = "https://design.coversmart.io/p/los-cachitos";

describe("ShareWithPlansDialog", () => {
  it("asks for the billing country before giving a link", async () => {
    // Arrange
    await render(
      <ShareWithPlansDialog website={site(7)} open onClose={() => {}} />,
      { wrapper: Wrapper },
    );

    // Assert
    await expect
      .element(page.getByText("Pick where the business pays to get its link."))
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "Text it" }))
      .not.toBeInTheDocument();
  });

  it("shares the Colombia plans in Spanish, tied to the business's deal and emailed to the business", async () => {
    // Arrange
    await render(
      <ShareWithPlansDialog website={site(7)} open onClose={() => {}} />,
      { wrapper: Wrapper },
    );

    // Act
    await page.getByRole("button", { name: /Colombia/ }).click();

    // Assert: the preview opens the peso plans for this deal.
    const link = `${PREVIEW}?d=12&b=Thayra+Romo&l=co`;
    await expect.element(page.getByText(link)).toBeVisible();
    const text = page
      .getByRole("link", { name: "Text it" })
      .element()
      .getAttribute("href");
    expect(decodeURIComponent(text ?? "")).toContain(
      "aquí está la vista previa",
    );
    // The email goes to the business by default, in Spanish.
    await expect
      .element(page.getByLabelText("Email to"))
      .toHaveValue("hola@thayra.co");
    const mail = page
      .getByRole("link", { name: "Email it" })
      .element()
      .getAttribute("href");
    expect(mail).toMatch(/^mailto:hola@thayra\.co\?/);
    expect(decodeURIComponent(mail ?? "")).toContain(
      "subject=Página web de Thayra Romo: vista previa",
    );
    expect(decodeURIComponent(mail ?? "")).toContain(link);
  });

  it("shares the US plans in English with an address typed in", async () => {
    // Arrange
    await render(
      <ShareWithPlansDialog website={site(7)} open onClose={() => {}} />,
      { wrapper: Wrapper },
    );

    // Act
    await page.getByRole("button", { name: /US/ }).click();
    await page.getByLabelText("Email to").fill("thayra@gmail.com");

    // Assert
    await expect
      .element(page.getByText(`${PREVIEW}?d=12&b=Thayra+Romo`))
      .toBeVisible();
    const mail = page
      .getByRole("link", { name: "Email it" })
      .element()
      .getAttribute("href");
    expect(decodeURIComponent(mail ?? "")).toContain(
      "mailto:thayra@gmail.com?subject=Thayra Romo website: your preview",
    );
  });

  it("does not fill in the email of a business that asked not to get emails", async () => {
    // Arrange
    await render(
      <ShareWithPlansDialog website={site(8)} open onClose={() => {}} />,
      { wrapper: Wrapper },
    );

    // Act
    await page.getByRole("button", { name: /US/ }).click();

    // Assert
    await expect
      .element(page.getByText("This business asked not to get emails."))
      .toBeVisible();
    await expect.element(page.getByLabelText("Email to")).toHaveValue("");
    await expect
      .element(page.getByRole("button", { name: "Email it" }))
      .toBeDisabled();
    // With no deal, the link still names the business.
    await expect
      .element(page.getByText(`${PREVIEW}?b=Quiet+Shop`))
      .toBeVisible();
  });
});
