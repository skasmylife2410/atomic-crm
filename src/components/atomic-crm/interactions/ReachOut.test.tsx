import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildCompany, StoryWrapper } from "@/test/StoryWrapper";

const data = {
  companies: [
    buildCompany({
      id: 1,
      name: "Glam Nails",
      phone_number: "773-555-0001",
      email: "hi@glamnails.example",
      website: "https://glamnails.example",
    }),
    buildCompany({
      id: 2,
      name: "Rosa's Bakery",
      phone_number: "773-555-0002",
      email: "",
      do_not_call: true,
    }),
  ],
  interactions: [
    {
      id: 1,
      company_id: 1,
      sales_id: 0,
      kind: "call" as const,
      outcome: "no_answer",
      note: null,
      date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  ],
};

const renderBusiness = (id: number) =>
  render(
    <StoryWrapper initialEntries={[`/companies/${id}/show`]} data={data}>
      {null}
    </StoryWrapper>,
  );

describe("Reaching out to a business on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("offers call, text and email links that open the phone's own apps", async () => {
    // Arrange
    const screen = await renderBusiness(1);

    // Assert
    await expect
      .element(screen.getByRole("link", { name: "Call" }))
      .toHaveAttribute("href", "tel:7735550001");
    await expect
      .element(screen.getByRole("link", { name: "Text" }))
      .toHaveAttribute("href", "sms:7735550001");
    await expect
      .element(screen.getByRole("link", { name: "Email" }))
      .toHaveAttribute("href", "mailto:hi@glamnails.example");
    await expect
      .element(screen.getByText("Called · No answer", { exact: false }))
      .toBeVisible();
  });

  it("logs a visit with an outcome and a note onto the last touches", async () => {
    // Arrange
    const screen = await renderBusiness(1);
    await expect.element(screen.getByText("Last touches")).toBeVisible();

    // Act
    await screen.getByRole("button", { name: "Log visit" }).click();
    await screen.getByRole("button", { name: "Talked to the owner" }).click();
    await screen
      .getByRole("textbox", { name: "Note" })
      .fill("Ask for Maria, back Friday");
    await screen.getByRole("button", { name: "Save" }).click();

    // Assert
    await expect
      .element(
        screen.getByText("Visited · Talked to the owner", { exact: false }),
      )
      .toBeVisible();
    await expect
      .element(screen.getByText("Ask for Maria, back Friday"))
      .toBeVisible();
  });

  it("blocks calling and texting a business that asked not to be called", async () => {
    // Arrange
    const screen = await renderBusiness(2);

    // Assert
    await expect
      .element(screen.getByRole("img", { name: "Do not call" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("img", { name: "Do not text" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("img", { name: "No email address" }))
      .toBeVisible();
    expect(screen.getByRole("link", { name: "Call" }).query()).toBeNull();
  });
});
