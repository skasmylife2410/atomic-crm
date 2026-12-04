import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { StoryWrapper } from "@/test/StoryWrapper";

import { DESIGN_OPTIONS, optionImageUrl } from "./optionCatalog";

const renderAt = (path: string) =>
  render(<StoryWrapper initialEntries={[path]}>{null}</StoryWrapper>);

const sectionHeadings = (screen: Awaited<ReturnType<typeof renderAt>>) =>
  screen
    .getByRole("heading", { level: 2 })
    .elements()
    .map((heading) => heading.textContent);

describe("Options", () => {
  beforeEach(async () => {
    await page.viewport(1280, 900);
  });

  it("shows a folder for each kind of business, with the nail designs in Nails & Beauty", async () => {
    // Act
    const screen = await renderAt("/options");

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Nails & Beauty" }))
      .toBeVisible();
    expect(sectionHeadings(screen)).toEqual([
      "Nails & Beauty",
      "Restaurants",
      "Auto",
      "Barbershops",
      "Bakeries",
      "Landscaping",
    ]);
    await expect
      .element(
        screen.getByText("28 designs: 4 made by us, 12 real, 12 concepts"),
      )
      .toBeVisible();
    expect(screen.getByText("Empty").elements()).toHaveLength(5);
  });

  it("keeps our sites, real businesses and concepts apart inside a folder", async () => {
    // Arrange
    const screen = await renderAt("/options");

    // Act
    await screen.getByRole("link", { name: /Nails & Beauty/ }).click();

    // Assert
    await expect
      .element(
        screen.getByRole("heading", { level: 1, name: "Nails & Beauty" }),
      )
      .toBeVisible();
    expect(sectionHeadings(screen)).toEqual([
      "Made by us",
      "Real businesses",
      "Concepts",
    ]);
    const real = screen.getByRole("region", { name: "Real businesses" });
    const concepts = screen.getByRole("region", { name: "Concepts" });
    // Top picks lead their group.
    expect(
      real.getByRole("heading", { level: 3 }).elements()[0].textContent,
    ).toBe("Venetian Nail Spa");
    await expect
      .element(concepts.getByText("Ouvert Nail/Style Salon"))
      .toBeVisible();
    expect(concepts.getByText("Venetian Nail Spa").query()).toBeNull();
    await expect
      .element(
        screen
          .getByRole("region", { name: "Made by us" })
          .getByText("Sexy Nails Salon: scroll animation"),
      )
      .toBeVisible();
  });

  it("says so when a folder has no designs yet", async () => {
    // Act
    const screen = await renderAt("/options/restaurants");

    // Assert
    await expect
      .element(screen.getByText("No designs for restaurants yet"))
      .toBeVisible();
  });

  it("has a screenshot file for every design", async () => {
    // Arrange
    const images = DESIGN_OPTIONS.map((option) => optionImageUrl(option.image));

    // Act
    const responses = await Promise.all(images.map((url) => fetch(url)));

    // Assert
    expect(images.length).toBeGreaterThan(0);
    for (const [index, response] of responses.entries()) {
      expect(response.headers.get("content-type"), images[index]).toMatch(
        /^image\//,
      );
    }
  });
});
