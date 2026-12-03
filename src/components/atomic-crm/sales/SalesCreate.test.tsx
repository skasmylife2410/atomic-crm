import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { buildSale, StoryWrapper } from "@/test/StoryWrapper";
import { SalesCreate } from "./SalesCreate";

const emailTaken = () =>
  Promise.reject(
    Object.assign(new Error("Email already used"), { code: "email_taken" }),
  );

const fillInviteForm = async (screen: Awaited<ReturnType<typeof render>>) => {
  await screen.getByLabelText(/first name/i).fill("Luis");
  await screen.getByLabelText(/last name/i).fill("Pena");
  await screen.getByLabelText(/^email/i).fill("luis@example.com");
  await screen.getByRole("button", { name: /^save$/i }).click();
};

describe("SalesCreate", () => {
  it("shows a link to send after inviting a new user", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper
        dataProvider={{
          salesCreate: async ({ first_name, last_name, email }) => ({
            ...buildSale({ first_name, last_name, email, id: 7 }),
            invite_token_hash: "fresh-token",
          }),
        }}
      >
        <SalesCreate />
      </StoryWrapper>,
    );

    // Act
    await fillInviteForm(screen);

    // Assert
    await expect
      .element(screen.getByText("Send Luis their invite link"))
      .toBeVisible();
    await expect
      .element(screen.getByText(/accept-invite\.html#token_hash=fresh-token/))
      .toBeVisible();
  });

  it("offers a new setup link when the email already has an account", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper
        dataProvider={{
          salesCreate: emailTaken,
          salesSetupLink: async () => "renewed-token",
        }}
      >
        <SalesCreate />
      </StoryWrapper>,
    );

    // Act
    await fillInviteForm(screen);
    await expect
      .element(screen.getByText("luis@example.com already has an account"))
      .toBeVisible();
    await screen.getByRole("button", { name: /get a new setup link/i }).click();

    // Assert
    await expect
      .element(screen.getByText("Send Luis their invite link"))
      .toBeVisible();
    await expect
      .element(screen.getByText(/accept-invite\.html#token_hash=renewed-token/))
      .toBeVisible();
  });

  it("explains why no link is made for a disabled user", async () => {
    // Arrange
    const screen = await render(
      <StoryWrapper
        dataProvider={{
          salesCreate: emailTaken,
          salesSetupLink: () =>
            Promise.reject(
              Object.assign(new Error("User is disabled"), {
                code: "user_disabled",
              }),
            ),
        }}
      >
        <SalesCreate />
      </StoryWrapper>,
    );

    // Act
    await fillInviteForm(screen);
    await screen.getByRole("button", { name: /get a new setup link/i }).click();

    // Assert
    await expect
      .element(screen.getByText("This user is disabled. Enable them first."))
      .toBeVisible();
    expect(screen.getByText("Send Luis their invite link").query()).toBeNull();
  });
});
