import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { buildCompany, StoryWrapper } from "@/test/StoryWrapper";

import type { Website } from "../types";

const buildWebsite = (overrides: Partial<Website>): Website => ({
  id: 1,
  name: "Site",
  url: "https://example.com/site",
  kind: "sample",
  status: "preview",
  created_at: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const data = {
  companies: [
    buildCompany({ id: 1, name: "Sexy Nails Salon" }),
    buildCompany({ id: 2, name: "Acme Bakery" }),
  ],
  websites: [
    buildWebsite({
      id: 1,
      name: "Sexy Nails demo",
      company_id: 1,
      url: "https://example.com/nails-demo",
    }),
    buildWebsite({
      id: 2,
      name: "Sexy Nails site",
      company_id: 1,
      kind: "client",
      status: "live",
      url: "https://example.com/nails",
    }),
    buildWebsite({
      id: 3,
      name: "Bakery menu",
      company_id: 2,
      status: "draft",
      url: "https://example.com/bakery",
    }),
    buildWebsite({
      id: 4,
      name: "Killer Design",
      kind: "own",
      status: "live",
      url: "https://example.com/agency",
    }),
    buildWebsite({
      id: 5,
      name: "Old salon page",
      company_id: 1,
      status: "archived",
      url: "https://example.com/old",
    }),
  ],
};

const renderWebsites = () =>
  render(
    <StoryWrapper data={data} initialEntries={["/websites"]}>
      {null}
    </StoryWrapper>,
  );

const groupHeadings = (screen: Awaited<ReturnType<typeof renderWebsites>>) =>
  screen
    .getByRole("heading", { level: 2 })
    .elements()
    .map((heading) => heading.textContent);

describe("WebsiteList", () => {
  beforeEach(async () => {
    await page.viewport(1280, 900);
  });

  it("opens on the customer demos, grouped under their business", async () => {
    // Act
    const screen = await renderWebsites();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Acme Bakery" }))
      .toBeVisible();
    expect(groupHeadings(screen)).toEqual(["Acme Bakery", "Sexy Nails Salon"]);
    await expect
      .element(screen.getByText("4 sites · 2 businesses · 1 live"))
      .toBeVisible();
    expect(screen.getByText("Old salon page").query()).toBeNull();
    expect(screen.getByText("Killer Design").query()).toBeNull();
  });

  it("names a demo without repeating the business it sits under", async () => {
    // Arrange
    const withPrefix = {
      ...data,
      websites: [
        ...data.websites,
        buildWebsite({
          id: 6,
          name: "Acme Bakery – spring menu",
          company_id: 2,
          url: "https://example.com/spring",
        }),
      ],
    };

    // Act
    const screen = await render(
      <StoryWrapper data={withPrefix} initialEntries={["/websites"]}>
        {null}
      </StoryWrapper>,
    );

    // Assert: the card reads short, its buttons still name the whole site.
    await expect
      .element(screen.getByRole("heading", { name: "Spring menu" }))
      .toBeVisible();
    await expect
      .element(
        screen.getByRole("button", { name: "Send Acme Bakery – spring menu" }),
      )
      .toBeVisible();
  });

  it("keeps your own sites in their own section", async () => {
    // Arrange
    const screen = await renderWebsites();
    const sections = screen.getByRole("navigation", {
      name: "Website sections",
    });

    // Act
    await sections.getByRole("link", { name: "My sites" }).click();

    // Assert
    await expect.element(screen.getByText("Killer Design")).toBeVisible();
    expect(groupHeadings(screen)).toEqual(["Your own sites"]);
    await expect.element(screen.getByText("1 site · 1 live")).toBeVisible();
    expect(screen.getByText("Bakery menu").query()).toBeNull();
    await expect
      .element(sections.getByRole("link", { name: "My sites" }))
      .toHaveAttribute("aria-current", "page");
  });

  it("opens the design ideas from the Ideas section", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen
      .getByRole("navigation", { name: "Website sections" })
      .getByRole("link", { name: "Ideas" })
      .click();

    // Assert: the ideas page keeps the same sections on top.
    await expect
      .element(
        screen
          .getByRole("navigation", { name: "Website sections" })
          .getByRole("link", { name: "Ideas" }),
      )
      .toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Bakery menu").query()).toBeNull();
  });

  it("sends a demo to its business straight from the card", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen.getByRole("button", { name: "Send Bakery menu" }).click();

    // Assert: the Send screen opens on that business, no picking needed.
    await expect
      .element(screen.getByRole("heading", { name: "Send to Acme Bakery" }))
      .toBeVisible();
  });

  it("shows archived sites only when Archived is picked", async () => {
    // Arrange
    const screen = await renderWebsites();
    await expect.element(screen.getByText("Bakery menu")).toBeVisible();

    // Act
    await screen.getByRole("button", { name: /^Archived/ }).click();

    // Assert
    await expect.element(screen.getByText("Old salon page")).toBeVisible();
    expect(screen.getByText("Bakery menu").query()).toBeNull();
  });

  it("finds sites by business name", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen
      .getByRole("searchbox", { name: "Search websites" })
      .fill("nails");

    // Assert
    await expect.element(screen.getByText("Sexy Nails site")).toBeVisible();
    await expect.element(screen.getByText("Sexy Nails demo")).toBeVisible();
    expect(screen.getByText("Bakery menu").query()).toBeNull();
    expect(screen.getByText("Killer Design").query()).toBeNull();
  });

  it("says so when nothing matches, and gets back to all sites", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen
      .getByRole("searchbox", { name: "Search websites" })
      .fill("plumber");

    // Assert
    await expect
      .element(screen.getByText("No sites match “plumber”"))
      .toBeVisible();
    await screen.getByRole("button", { name: "Show all active sites" }).click();
    await expect.element(screen.getByText("Bakery menu")).toBeVisible();
  });

  it("marks a site live from its menu", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen.getByRole("button", { name: "Manage Bakery menu" }).click();
    await screen.getByRole("menuitemradio", { name: "Live" }).click();

    // Assert
    await expect
      .element(screen.getByText("Bakery menu is now Live"))
      .toBeVisible();
    await expect
      .element(screen.getByText("4 sites · 2 businesses · 2 live"))
      .toBeVisible();
  });

  it("presents a business's sites one after the other", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen
      .getByRole("button", { name: "Present Sexy Nails Salon, 2 sites" })
      .click();

    // Assert: the live site comes first, then the preview.
    const dialog = screen.getByRole("dialog");
    await expect
      .element(dialog.getByRole("heading", { name: "Sexy Nails site" }))
      .toBeVisible();
    await expect.element(dialog.getByText("1 of 2")).toBeVisible();
    await dialog.getByRole("button", { name: "Next site" }).click();
    await expect
      .element(dialog.getByRole("heading", { name: "Sexy Nails demo" }))
      .toBeVisible();
    await expect
      .element(dialog.getByTitle("Sexy Nails demo"))
      .toHaveAttribute("src", "https://example.com/nails-demo");
    await userEvent.keyboard("{ArrowRight}");
    await expect
      .element(dialog.getByRole("heading", { name: "Sexy Nails site" }))
      .toBeVisible();
  });

  it("pages through sites with the arrow keys as soon as it opens", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen.getByRole("button", { name: "Present websites" }).click();
    await expect.element(screen.getByText("1 of 3")).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}");

    // Assert: it wraps around to the last site.
    await expect.element(screen.getByText("3 of 3")).toBeVisible();
  });

  it("removes a site only after you confirm", async () => {
    // Arrange
    const screen = await renderWebsites();

    // Act
    await screen.getByRole("button", { name: "Manage Bakery menu" }).click();
    await screen.getByRole("menuitem", { name: "Delete" }).click();
    await screen.getByRole("button", { name: "Delete" }).click();

    // Assert
    await expect.element(screen.getByText("Bakery menu deleted")).toBeVisible();
    await expect
      .element(screen.getByRole("heading", { name: "Acme Bakery" }))
      .not.toBeInTheDocument();
  });
});
