import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { buildContact, buildSale, StoryWrapper } from "@/test/StoryWrapper";

import type { Db } from "../providers/fakerest/dataGenerator/types";
import type { Task, Website } from "../types";

const daysFromToday = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const buildTask = (overrides: Partial<Task>): Task =>
  ({
    id: 1,
    contact_id: 1,
    type: "Call",
    text: "Call back",
    due_date: daysFromToday(1),
    sales_id: 0,
    ...overrides,
  }) as Task;

const buildWebsite = (overrides: Partial<Website>): Website => ({
  id: 1,
  name: "Site",
  url: "https://example.com/site",
  kind: "client",
  status: "live",
  created_at: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const phone = [{ number: "555-0100", type: "Work" as const }];

// Two contacts share an email, one can't be reached, one task is overdue.
const messyData: Partial<Db> = {
  contacts: [
    buildContact({ id: 1, first_name: "Ada", last_name: "Lovelace" }),
    buildContact({ id: 2, first_name: "Ada", last_name: "King" }),
    buildContact({
      id: 3,
      first_name: "Grace",
      last_name: "Hopper",
      email_jsonb: [],
      phone_jsonb: [],
    }),
    buildContact({
      id: 4,
      first_name: "Alan",
      last_name: "Turing",
      email_jsonb: [{ email: "alan@example.com", type: "Work" }],
      phone_jsonb: phone,
    }),
  ],
  tasks: [
    buildTask({ id: 1, text: "Send the quote", due_date: daysFromToday(-3) }),
    buildTask({ id: 2, text: "Plan the shoot", due_date: daysFromToday(2) }),
  ],
};

const tidyData: Partial<Db> = {
  contacts: [
    buildContact({
      id: 4,
      first_name: "Alan",
      last_name: "Turing",
      email_jsonb: [{ email: "alan@example.com", type: "Work" }],
    }),
  ],
};

const renderSettings = (path: string, data: Partial<Db> = messyData) =>
  render(
    <StoryWrapper data={data} initialEntries={[path]}>
      <></>
    </StoryWrapper>,
  );

describe("SettingsPage", () => {
  beforeAll(async () => {
    await page.viewport(1280, 900);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens on the overview and sends you to data health to review problems", async () => {
    // Arrange
    const screen = await renderSettings("/settings");
    await expect
      .element(screen.getByRole("heading", { name: "Overview" }))
      .toBeVisible();

    // Act
    await expect.element(screen.getByText("3 things to look at")).toBeVisible();
    await screen.getByRole("button", { name: "Review" }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Data health" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "Data health" }))
      .toHaveAttribute("aria-current", "page");
  });

  it("says the workspace is tidy when no check finds anything", async () => {
    // Arrange, Act
    const screen = await renderSettings("/settings", tidyData);

    // Assert
    await expect
      .element(screen.getByText("Everything looks tidy"))
      .toBeVisible();
    expect(screen.getByRole("button", { name: "Review" }).query()).toBeNull();
  });

  it("lists duplicate, unreachable and overdue records with links to them", async () => {
    // Arrange
    const screen = await renderSettings("/settings/health");
    await expect
      .element(screen.getByText(/checks found something to look at/))
      .toBeVisible();

    // Act
    await screen.getByText("Possible duplicate contacts").click();
    await screen.getByText("Contacts with no email or phone").click();
    await screen.getByText("Overdue tasks").click();

    // Assert
    await expect
      .element(screen.getByRole("link", { name: "Ada King" }))
      .toHaveAttribute("href", "/contacts/2/show");
    await expect.element(screen.getByText("ada@example.com")).toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "Grace Hopper" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: /Send the quote/ }))
      .toBeVisible();
    expect(screen.getByText(/Plan the shoot/).query()).toBeNull();
  });

  it("checks every site that is not archived and flags the one that does not answer", async () => {
    // Arrange
    vi.spyOn(window, "fetch").mockImplementation(async (input) =>
      String(input).includes("broken")
        ? Promise.reject(new TypeError("Failed to fetch"))
        : new Response(null),
    );
    const data: Partial<Db> = {
      websites: [
        buildWebsite({ id: 1, name: "Salon site", url: "https://salon.test" }),
        buildWebsite({
          id: 2,
          name: "Bakery menu",
          url: "https://broken.test",
          status: "preview",
        }),
        buildWebsite({
          id: 3,
          name: "Old page",
          url: "https://old.test",
          status: "archived",
        }),
      ],
    };

    // Act
    const screen = await renderSettings("/settings/monitor", data);

    // Assert
    await expect
      .element(screen.getByText("1 site not answering"))
      .toBeVisible();
    await expect.element(screen.getByText("No answer")).toBeVisible();
    await expect.element(screen.getByText(/^Up · \d+ ms$/)).toBeVisible();
    expect(screen.getByText("Old page").query()).toBeNull();
  });

  it("lets an admin make a new setup link for a teammate", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper
        initialEntries={["/settings/team"]}
        data={{
          sales: [
            buildSale(),
            buildSale({
              id: 9,
              first_name: "Luis",
              last_name: "Pena",
              email: "luis@example.com",
              administrator: false,
              user_id: "9",
            }),
          ],
        }}
        dataProvider={{ salesSetupLink: async () => "team-token" }}
      >
        <></>
      </StoryWrapper>,
    );
    await expect
      .element(screen.getByRole("link", { name: "Invite" }))
      .toBeVisible();

    // Act
    await screen.getByRole("button", { name: "Manage Luis Pena" }).click();
    await screen.getByRole("menuitem", { name: "Get a setup link" }).click();

    // Assert
    await expect
      .element(screen.getByText("Send Luis their invite link"))
      .toBeVisible();
    await expect
      .element(screen.getByText(/accept-invite\.html#token_hash=team-token/))
      .toBeVisible();
  });

  it("shows the team to someone who is not an admin, without ways to change it", async () => {
    // Arrange, Act
    const screen = await render(
      <StoryWrapper
        initialEntries={["/settings/team"]}
        authProvider={{
          canAccess: async ({ resource }) => resource !== "sales",
        }}
      >
        <></>
      </StoryWrapper>,
    );

    // Assert
    await expect
      .element(screen.getByText("Only admins can invite or change people."))
      .toBeVisible();
    expect(screen.getByRole("link", { name: "Invite" }).query()).toBeNull();
    expect(screen.getByRole("button", { name: /^Manage / }).query()).toBeNull();
  });

  it("explains what is wrong with a new password before saving it", async () => {
    // Arrange
    const screen = await renderSettings("/settings/security");
    const save = screen.getByRole("button", { name: "Save new password" });

    // Act
    await screen.getByLabelText("New password").fill("short");
    await screen.getByLabelText("Type it again").fill("short");
    await save.click();

    // Assert
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("Use at least 8 characters.");

    // Act
    await screen.getByLabelText("New password").fill("long enough 1");
    await screen.getByLabelText("Type it again").fill("long enough 2");

    // Assert
    await expect
      .element(screen.getByRole("alert"))
      .toHaveTextContent("The two passwords do not match.");
  });

  it("changes the password and clears the form", async () => {
    // Arrange
    const screen = await renderSettings("/settings/security");

    // Act
    await screen.getByLabelText("New password").fill("a much better one");
    await screen.getByLabelText("Type it again").fill("a much better one");
    await screen.getByRole("button", { name: "Save new password" }).click();

    // Assert
    await expect.element(screen.getByText("Password changed")).toBeVisible();
    await expect.element(screen.getByLabelText("New password")).toHaveValue("");
  });

  it("says why the server refused the new password", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper
        initialEntries={["/settings/security"]}
        dataProvider={{
          changeOwnPassword: () =>
            Promise.reject(
              Object.assign(new Error("Same password"), {
                code: "same_password",
              }),
            ),
        }}
      >
        <></>
      </StoryWrapper>,
    );

    // Act
    await screen.getByLabelText("New password").fill("my current one");
    await screen.getByLabelText("Type it again").fill("my current one");
    await screen.getByRole("button", { name: "Save new password" }).click();

    // Assert
    await expect
      .element(
        screen.getByText("That is already your password. Pick a new one."),
      )
      .toBeVisible();
  });
});
