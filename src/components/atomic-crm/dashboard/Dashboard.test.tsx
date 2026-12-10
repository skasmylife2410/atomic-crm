import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { DEFAULT_USER } from "@/components/atomic-crm/providers/fakerest/authProvider";
import { buildCompany, buildDeal, StoryWrapper } from "@/test/StoryWrapper";

import type { Task } from "../types";
import { Dashboard } from "./Dashboard";
import { MobileDashboard } from "./MobileDashboard";

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const followUp: Task = {
  id: 1,
  company_id: 1,
  type: "call",
  text: "Call the owner about the quote",
  due_date: yesterday,
  sales_id: DEFAULT_USER.id,
};

// A business-first workspace: no contacts and no notes, which used to show the onboarding steps.
const data = {
  companies: [
    buildCompany({ id: 1, name: "Glam Nails", lead_status: "green" }),
    buildCompany({ id: 2, name: "Rosa's Bakery", lead_status: "warm" }),
    buildCompany({ id: 3, name: "Quick Lube", lead_status: null }),
  ],
  deals: [buildDeal({ id: 1, company_id: 1, name: "Glam Nails site" })],
  tasks: [followUp],
  websites: [
    {
      id: 1,
      name: "Glam Nails demo",
      url: "https://glam-nails.skasmylife2410.workers.dev",
      kind: "sample" as const,
      status: "preview" as const,
      company_id: 1,
      created_at: "2026-12-01T10:00:00.000Z",
    },
  ],
};

const renderDashboard = () =>
  render(
    <StoryWrapper data={data}>
      <Dashboard />
    </StoryWrapper>,
  );

describe("Dashboard", () => {
  beforeEach(async () => {
    await page.viewport(1280, 900);
  });

  it("opens on today's numbers and follow-ups even with no contacts", async () => {
    // Act
    const screen = await renderDashboard();

    // Assert
    await expect
      .element(screen.getByRole("heading", { level: 1, name: "Today" }))
      .toBeVisible();
    await expect.element(screen.getByText("1 overdue")).toBeVisible();
    await expect.element(screen.getByText("1 green · 1 warm")).toBeVisible();
    await expect
      .element(screen.getByText(/Call the owner about the quote/))
      .toBeVisible();
  });

  it("works the smart lists: green first, then any list you pick", async () => {
    // Arrange
    const screen = await renderDashboard();
    const lists = screen.getByRole("region", { name: "Smart lists" });
    await expect
      .element(
        lists.getByRole("list", { name: "Green" }).getByText("Glam Nails"),
      )
      .toBeVisible();

    // Act
    await lists.getByRole("button", { name: /No next step/ }).click();

    // Assert: the warm bakery has nothing planned; the nail salon has its call.
    const noNextStep = lists.getByRole("list", { name: "No next step" });
    await expect.element(noNextStep.getByText("Rosa's Bakery")).toBeVisible();
    expect(noNextStep.getByText("Glam Nails").query()).toBeNull();
    await expect
      .element(lists.getByRole("link", { name: "Call Rosa's Bakery" }))
      .not.toBeInTheDocument();
  });

  it("puts the demos that are built and not sent on top, one tap from sending", async () => {
    // Arrange
    const screen = await renderDashboard();
    await expect
      .element(screen.getByRole("heading", { name: /Demo ready, not sent/ }))
      .toBeVisible();

    // Act
    await screen.getByRole("button", { name: "Send to Glam Nails" }).click();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Send to Glam Nails" }))
      .toBeVisible();
  });

  it("sums the day up in one line on a phone, above what to send", async () => {
    // Arrange
    await page.viewport(393, 852);

    // Act
    const screen = await render(
      <StoryWrapper data={data}>
        <MobileDashboard />
      </StoryWrapper>,
    );

    // Assert
    await expect
      .element(screen.getByRole("link", { name: "1 due" }))
      .toHaveAttribute("href", "/tasks");
    await expect.element(screen.getByText(/\(1 overdue\)/)).toBeVisible();
    await expect
      .element(screen.getByRole("button", { name: "Send to Glam Nails" }))
      .toBeVisible();
  });
});
