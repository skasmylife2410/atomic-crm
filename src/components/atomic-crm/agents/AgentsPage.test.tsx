import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { StoryWrapper } from "@/test/StoryWrapper";

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const data = {
  agent_requests: [
    {
      id: 1,
      created_at: hoursAgo(3),
      agent: "scout",
      request: "20 bakeries near 60638 with no website",
      status: "done" as const,
      result: "Added 18 businesses to Prospects.",
      sales_id: 0,
      started_at: hoursAgo(2.5),
      finished_at: hoursAgo(2),
    },
    {
      id: 2,
      created_at: hoursAgo(1),
      agent: "polish",
      request: "Review the Agents page",
      status: "queued" as const,
      sales_id: 0,
    },
  ],
};

const renderAgents = () =>
  render(
    <StoryWrapper initialEntries={["/agents"]} data={data}>
      {null}
    </StoryWrapper>,
  );

describe("Agents page on a phone", () => {
  beforeEach(async () => {
    await page.viewport(393, 852);
  });

  it("shows who is on the team and what each request is doing", async () => {
    // Arrange
    const screen = await renderAgents();

    // Assert
    await expect
      .element(screen.getByRole("heading", { name: "Scout" }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Scout · Done", { exact: false }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Added 18 businesses to Prospects."))
      .toBeVisible();
    await expect
      .element(screen.getByText("Polish · Waiting", { exact: false }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Worker last finished", { exact: false }))
      .toBeVisible();
  });

  it("queues a request for an agent in plain words", async () => {
    // Arrange
    const screen = await renderAgents();

    // Act
    await screen.getByRole("button", { name: "Ask Closer" }).click();
    await screen
      .getByRole("textbox", { name: "What do you need?" })
      .fill("Pitch kit for Glam Nails before Friday");
    await screen.getByRole("button", { name: "Send to Closer" }).click();

    // Assert
    await expect
      .element(screen.getByText("Closer · Waiting", { exact: false }))
      .toBeVisible();
    await expect
      .element(screen.getByText("Pitch kit for Glam Nails before Friday"))
      .toBeVisible();
  });
});
