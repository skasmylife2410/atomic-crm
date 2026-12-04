import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildCompany, buildDeal, StoryWrapper } from "@/test/StoryWrapper";

const data = {
  companies: [
    buildCompany({
      id: 1,
      name: "Glam Nails",
      phone_number: "773-555-0001",
      email: "hi@glamnails.example",
      website: null,
    }),
    buildCompany({
      id: 2,
      name: "Rosa's Bakery",
      phone_number: "773-555-0002",
      email: "",
      website: "https://rosas.example",
      do_not_call: true,
    }),
    buildCompany({
      id: 3,
      name: "Loop Barbers",
      phone_number: "",
      email: "cut@loopbarbers.example",
      website: "https://loopbarbers.example",
    }),
  ],
  deals: [
    buildDeal({
      id: 1,
      company_id: 1,
      name: "Glam Nails",
      stage: "opportunity",
    }),
    buildDeal({ id: 2, company_id: 2, name: "Rosa's", stage: "opportunity" }),
    buildDeal({ id: 3, company_id: 3, name: "Loop", stage: "opportunity" }),
  ],
};

const renderPipeline = () =>
  render(
    <StoryWrapper initialEntries={["/deals"]} data={data}>
      {null}
    </StoryWrapper>,
  );

describe("Pipeline on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("marks who has no website and who must not be called, with a call button per row", async () => {
    // Arrange
    const screen = await renderPipeline();

    // Assert
    await expect.element(screen.getByText("No website")).toBeVisible();
    await expect.element(screen.getByText("Do not call")).toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "Call Glam Nails" }))
      .toHaveAttribute("href", "tel:7735550001");
    await expect
      .element(screen.getByRole("img", { name: "Do not call Rosa's Bakery" }))
      .toBeVisible();
  });

  it("texts the stage one business at a time, leaving out blocked numbers", async () => {
    // Arrange
    const screen = await renderPipeline();

    // Act
    await screen.getByRole("button", { name: "Text 3" }).click();

    // Assert: only Glam Nails can be texted; the message carries its name
    await expect
      .element(screen.getByRole("heading", { name: "Text 1 business" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByText("1 must not be called, so not texted either.", {
          exact: false,
        }),
      )
      .toBeVisible();
    const link = screen.getByRole("link", { name: "Text Glam Nails" });
    await expect
      .element(link)
      .toHaveAttribute(
        "href",
        expect.stringContaining("sms:7735550001?&body=Hi%20Glam%20Nails"),
      );
  });

  it("emails the stage from the mail app with the addresses in BCC", async () => {
    // Arrange
    const screen = await renderPipeline();

    // Act
    await screen.getByRole("button", { name: "Email 3" }).click();

    // Assert: Rosa's has no address, the other two go in BCC
    await expect
      .element(screen.getByRole("heading", { name: "Email 2 businesses" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "Open in mail app" }))
      .toHaveAttribute(
        "href",
        expect.stringContaining(
          "bcc=hi%40glamnails.example%2Ccut%40loopbarbers.example",
        ),
      );
  });
});
