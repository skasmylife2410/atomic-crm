import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildCompany, buildDeal, StoryWrapper } from "@/test/StoryWrapper";

const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

// Two businesses near home base (60638) and one downtown, 10 miles away.
// Sectors are the default ones, since the test wrapper does not load a configuration.
const data = {
  companies: [
    buildCompany({
      id: 1,
      name: "Glam Nails",
      sector: "health-care",
      zipcode: "60638",
      email: "hi@glamnails.example",
      created_at: lastWeek,
      phone_number: "773-555-0001",
      website: "https://glamnails.example",
    }),
    buildCompany({
      id: 2,
      name: "Rosa's Bakery",
      sector: "consumer-staples",
      zipcode: "60632",
      email: "",
      created_at: lastWeek,
      phone_number: "773-555-0002",
      do_not_call: true,
    }),
    buildCompany({
      id: 3,
      name: "Loop Barbers",
      sector: "consumer-discretionary",
      zipcode: "60611",
      email: "cut@loopbarbers.example",
      created_at: "2025-01-01T09:00:00.000Z",
      phone_number: "773-555-0003",
      on_dnc_registry: false,
    }),
  ],
  deals: [
    buildDeal({
      id: 1,
      company_id: 1,
      name: "Glam Nails",
      stage: "opportunity",
    }),
  ],
};

const renderProspects = () =>
  render(
    <StoryWrapper initialEntries={["/companies"]} data={data}>
      {null}
    </StoryWrapper>,
  );

describe("Prospects on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("narrows the list by distance from home base, type and date added", async () => {
    // Arrange
    const screen = await renderProspects();
    await expect.element(screen.getByText("Loop Barbers")).toBeVisible();

    // Act: within 5 miles of 60638
    await screen.getByRole("button", { name: "More filters" }).click();
    await screen.getByRole("button", { name: "5 mi" }).click();

    // Assert
    await expect.element(screen.getByText("Glam Nails")).toBeVisible();
    await expect.element(screen.getByText("Rosa's Bakery")).toBeVisible();
    expect(screen.getByText("Loop Barbers").query()).toBeNull();

    // Act: only bakeries, added in the last 30 days
    await screen
      .getByRole("combobox", { name: "Type of business" })
      .selectOptions("consumer-staples");
    await screen
      .getByRole("combobox", { name: "Date added" })
      .selectOptions("30");

    // Assert
    await expect.element(screen.getByText("Rosa's Bakery")).toBeVisible();
    expect(screen.getByText("Glam Nails").query()).toBeNull();
  });

  it("shows who has no website and keeps you from dialing a do-not-call number", async () => {
    // Arrange
    const screen = await renderProspects();
    await expect.element(screen.getByText("Rosa's Bakery")).toBeVisible();

    // Assert: the bakery has no site and must not be called; the salon has a site.
    expect(screen.getByText("No website").all()).toHaveLength(2);
    await expect
      .element(screen.getByRole("img", { name: "Do not call Rosa's Bakery" }))
      .toBeVisible();
    expect(
      screen.getByRole("link", { name: "Call Rosa's Bakery" }).query(),
    ).toBeNull();
    await expect
      .element(screen.getByRole("link", { name: "Call Loop Barbers" }))
      .toHaveAttribute("href", "tel:7735550003");

    // Act: only businesses with no website that are OK to call
    await screen.getByRole("button", { name: "More filters" }).click();
    await screen
      .getByRole("combobox", { name: "Website" })
      .selectOptions("none");
    await screen.getByRole("combobox", { name: "Calling" }).selectOptions("ok");

    // Assert
    await expect.element(screen.getByText("Loop Barbers")).toBeVisible();
    expect(screen.getByText("Glam Nails").query()).toBeNull();
    expect(screen.getByText("Rosa's Bakery").query()).toBeNull();
  });

  it("adds every listed business that is not in the pipeline yet", async () => {
    // Arrange: Glam Nails already has a deal, the other two do not.
    const screen = await renderProspects();

    // Act
    await screen.getByRole("button", { name: "Add 2 to pipeline" }).click();
    await screen.getByRole("button", { name: "Add to pipeline" }).click();

    // Assert
    await expect
      .element(screen.getByText("2 added to the pipeline"))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: "All in pipeline" }))
      .toBeDisabled();
  });

  it("emails the listed businesses that have an address, in BCC", async () => {
    // Arrange
    const screen = await renderProspects();

    // Act
    await screen.getByRole("button", { name: "Email 3" }).click();

    // Assert: the bakery has no email and is left out.
    await expect
      .element(screen.getByRole("heading", { name: "Email 2 businesses" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByText(
          "1 in this list has no email address and is left out.",
        ),
      )
      .toBeVisible();
    const open = screen.getByRole("link", { name: "Open in mail app" });
    expect(open.element().getAttribute("href")).toContain(
      "bcc=hi%40glamnails.example%2Ccut%40loopbarbers.example",
    );
  });
});
