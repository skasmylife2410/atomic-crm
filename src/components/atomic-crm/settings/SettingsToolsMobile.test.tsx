import { beforeAll, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildContact, StoryWrapper } from "@/test/StoryWrapper";

const data = {
  contacts: [
    buildContact({ id: 1, first_name: "Ada", last_name: "Lovelace" }),
    buildContact({ id: 2, first_name: "Ada", last_name: "King" }),
  ],
};

const renderMobileSettings = () =>
  render(
    <StoryWrapper data={data} initialEntries={["/settings"]}>
      <></>
    </StoryWrapper>,
  );

describe("Settings tools on a phone", () => {
  beforeAll(async () => {
    await page.viewport(393, 852);
  });

  it("opens a tool in a full-screen sheet from its row", async () => {
    // Arrange
    const screen = await renderMobileSettings();

    // Act
    await screen.getByRole("button", { name: /^Data health/ }).click();

    // Assert
    const sheet = screen.getByRole("dialog");
    await expect
      .element(sheet.getByRole("heading", { name: "Data health" }))
      .toBeVisible();
    await expect
      .element(sheet.getByText("1 of 5 checks found something to look at."))
      .toBeVisible();
  });

  it("customizes the workspace in a sheet that closes once saved", async () => {
    // Arrange
    const screen = await renderMobileSettings();
    await screen.getByRole("button", { name: /^Customize workspace/ }).click();
    const sheet = screen.getByRole("dialog");

    // Act
    await sheet.getByLabelText("App Title").fill("Killer Design CRM");
    await sheet.getByRole("button", { name: "Save" }).click();

    // Assert
    await expect
      .element(screen.getByText("Configuration saved successfully"))
      .toBeVisible();
    await expect.element(screen.getByRole("dialog")).not.toBeInTheDocument();
  });
});
