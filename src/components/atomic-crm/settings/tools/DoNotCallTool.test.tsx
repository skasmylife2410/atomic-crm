import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { buildCompany, StoryWrapper } from "@/test/StoryWrapper";

import { DoNotCallTool } from "./DoNotCallTool";

const data = {
  companies: [
    buildCompany({ id: 1, name: "Glam Nails", phone_number: "(773) 555-1234" }),
    buildCompany({
      id: 2,
      name: "Rosa's Bakery",
      phone_number: "773-555-0000",
    }),
    buildCompany({
      id: 3,
      name: "Loop Barbers",
      phone_number: "312-555-0000",
      do_not_email: true,
    }),
    buildCompany({ id: 4, name: "No Phone Co", phone_number: "" }),
  ],
};

const registryFile = (lines: string[]) =>
  new File([lines.join("\n") + "\n"], "773.txt", { type: "text/plain" });

describe("Do Not Call tool", () => {
  it("marks the numbers found in a registry file and clears the rest of that area code", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper data={data} initialEntries={["/settings/dnc"]}>
        <DoNotCallTool />
      </StoryWrapper>,
    );
    await expect.element(screen.getByText("Not checked yet")).toBeVisible();
    expect(
      screen.getByText("Not checked yet").element().nextElementSibling
        ?.textContent,
    ).toBe("3");

    // Act
    await screen
      .getByLabelText("Check a registry file")
      .upload(registryFile(["773,5551234", "773,5559999"]));

    // Assert: the salon is on the list, the bakery is clear, the barber's 312 number was not covered.
    await expect
      .element(
        screen.getByText(
          "Checked 2 businesses: 1 on the list, 1 outside these area codes",
        ),
      )
      .toBeVisible();
    await expect.element(screen.getByText(/^Last checked/)).toBeVisible();
    expect(
      screen.getByText("On the list").element().nextElementSibling?.textContent,
    ).toBe("1");
    expect(
      screen.getByText("Not checked yet").element().nextElementSibling
        ?.textContent,
    ).toBe("1");
  });

  it("lists the businesses that asked not to be contacted", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper data={data} initialEntries={["/settings/dnc"]}>
        <DoNotCallTool />
      </StoryWrapper>,
    );

    // Assert
    const row = screen.getByRole("link", { name: "Loop Barbers" });
    await expect.element(row).toBeVisible();
    await expect.element(screen.getByText("Do not email")).toBeVisible();
  });
});
