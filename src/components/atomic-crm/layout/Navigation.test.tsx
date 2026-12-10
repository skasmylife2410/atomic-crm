import type { ReactNode } from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { DEFAULT_USER } from "@/components/atomic-crm/providers/fakerest/authProvider";
import { buildCompany, buildDeal, StoryWrapper } from "@/test/StoryWrapper";

import { MobileNavigation } from "./MobileNavigation";
import { NavRail } from "./NavRail";

const data = {
  companies: [buildCompany({ id: 1, name: "Glam Nails" })],
  deals: [buildDeal({ id: 1, company_id: 1, name: "Glam Nails" })],
};

// The owner's account: an administrator also manages the other users.
const owner = {
  getIdentity: async () => ({
    id: DEFAULT_USER.id,
    fullName: "Jane Doe",
    administrator: true,
  }),
};

const renderApp = (chrome: ReactNode, entry = "/companies") =>
  render(
    <StoryWrapper
      initialEntries={[entry]}
      data={data}
      chrome={chrome}
      authProvider={owner}
    >
      {null}
    </StoryWrapper>,
  );

const renderPhone = (entry?: string) => renderApp(<MobileNavigation />, entry);
const renderDesktop = () => renderApp(<NavRail />);

const linkNames = (nav: ReturnType<typeof page.getByRole>) =>
  nav
    .getByRole("link")
    .elements()
    .map((link) => link.textContent);

describe("Navigation on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("keeps four screens in the bar, with Send in the middle", async () => {
    // Act
    const screen = await renderPhone();
    const bar = screen.getByRole("navigation", { name: "CRM navigation" });
    await expect
      .element(bar.getByRole("link", { name: "Prospects" }))
      .toHaveAttribute("aria-current", "page");

    // Assert
    expect(linkNames(bar)).toEqual([
      "Today",
      "Prospects",
      "Websites",
      "Billing",
    ]);
    await expect
      .element(bar.getByRole("button", { name: "Send" }))
      .toBeVisible();
  });

  it("opens the Send screen from the middle button", async () => {
    // Arrange
    const screen = await renderPhone();

    // Act
    await screen
      .getByRole("navigation", { name: "CRM navigation" })
      .getByRole("button", { name: "Send" })
      .click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send a website" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: /Glam Nails/ }))
      .toBeVisible();
  });

  it("reaches the other screens from the menu button", async () => {
    // Arrange
    const screen = await renderPhone();

    // Act
    await screen.getByRole("button", { name: "Menu" }).click();

    // Assert
    const menu = screen.getByRole("dialog", { name: "Menu" });
    expect(linkNames(menu.getByRole("list"))).toEqual([
      "TasksFollow-ups and reminders",
      "ContactsOwners and managers",
      "PlaybookClose the sale, move the domain, hand off",
      "AgentsWho does what, and what they are doing",
      "UsersInvite someone or resend their link",
      "SettingsProfile, language, sign out",
    ]);

    // Act
    await menu.getByRole("link", { name: /Playbook/ }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { level: 1, name: /Playbook/ }))
      .toBeVisible();
  });

  it("starts a new task from the menu", async () => {
    // Arrange
    const screen = await renderPhone();

    // Act
    await screen.getByRole("button", { name: "Menu" }).click();
    await screen
      .getByRole("dialog", { name: "Menu" })
      .getByRole("button", { name: "Task" })
      .click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: /task/i }))
      .toBeVisible();
  });

  it("lands on Today where the More screen used to be", async () => {
    // Act
    const screen = await renderPhone("/more");

    // Assert
    await expect
      .element(
        screen
          .getByRole("navigation", { name: "CRM navigation" })
          .getByRole("link", { name: "Today" }),
      )
      .toHaveAttribute("aria-current", "page");
  });
});

describe("Navigation on a desktop", () => {
  beforeEach(async () => {
    await page.viewport(1280, 900);
  });

  it("lists six screens, with sending on top", async () => {
    // Act
    const screen = await renderDesktop();
    const rail = screen.getByRole("complementary");
    await expect
      .element(rail.getByRole("link", { name: "Prospects" }))
      .toHaveAttribute("aria-current", "page");

    await expect
      .element(rail.getByRole("link", { name: "Settings" }))
      .toBeVisible();

    // Assert
    expect(linkNames(rail.getByRole("navigation"))).toEqual([
      "Today",
      "Prospects",
      "Websites",
      "Billing",
      "Playbook",
      "Settings",
    ]);

    // Act
    await rail.getByRole("button", { name: "Send a website" }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send a website" }))
      .toBeVisible();
  });

  it("switches Prospects between the list and the board", async () => {
    // Arrange
    const screen = await renderDesktop();
    const views = screen.getByRole("navigation", { name: "Prospects view" });

    // Act
    await views.getByRole("link", { name: "Board" }).click();

    // Assert: the board is still under Prospects in the rail.
    await expect
      .element(
        screen
          .getByRole("navigation", { name: "Prospects view" })
          .getByRole("link", { name: "Board" }),
      )
      .toHaveAttribute("aria-current", "page");
    await expect
      .element(
        screen.getByRole("complementary").getByRole("link", {
          name: "Prospects",
        }),
      )
      .toHaveAttribute("aria-current", "page");
  });
});
