import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { buildContact, StoryWrapper } from "@/test/StoryWrapper";

import type { ContactNote } from "../../types";
import { ContactShow } from "../ContactShow";

const mockIsMobile = vi.hoisted(() => vi.fn(() => false));
vi.mock("@/hooks/use-mobile", () => ({
  useIsMobile: mockIsMobile,
}));

const note = (overrides: Partial<ContactNote>): ContactNote => ({
  id: 1,
  contact_id: 1,
  text: "",
  date: "2026-11-20T10:00:00.000Z",
  sales_id: 0,
  status: "warm",
  ...overrides,
});

const data = {
  contacts: [buildContact({ id: 1, first_name: "Ada", last_name: "Lovelace" })],
  contact_notes: [
    note({
      id: 1,
      text: "Signed the contract",
      date: "2026-11-20T10:00:00.000Z",
      attachments: [
        {
          src: "https://files.test/contract.pdf",
          title: "contract.pdf",
          type: "application/pdf",
        } as never,
      ],
    }),
    note({
      id: 2,
      date: "2026-11-25T10:00:00.000Z",
      attachments: [
        {
          src: "https://files.test/storefront.jpg",
          title: "storefront.jpg",
          type: "image/jpeg",
        } as never,
      ],
    }),
  ],
};

const renderContact = () =>
  render(
    <StoryWrapper data={data}>
      <ContactShow resource="contacts" id={1} />
    </StoryWrapper>,
  );

const quote = () =>
  new File(["quote"], "quote.pdf", { type: "application/pdf" });

describe("Contact files on desktop", () => {
  beforeEach(() => {
    mockIsMobile.mockReturnValue(false);
  });

  it("lists every file from the contact's notes, newest first", async () => {
    // Arrange, Act
    const screen = await renderContact();
    const files = screen.getByRole("list", { name: "Files" });

    // Assert
    await expect
      .element(files.getByRole("link", { name: /storefront\.jpg/ }))
      .toHaveAttribute("href", "https://files.test/storefront.jpg");
    await expect
      .element(files.getByRole("link", { name: /contract\.pdf/ }))
      .toBeVisible();
    expect(
      files
        .getByRole("listitem")
        .all()
        .map((item) => item.element().textContent),
    ).toEqual([
      expect.stringContaining("storefront.jpg"),
      expect.stringContaining("contract.pdf"),
    ]);
  });

  it("adds picked files to the contact", async () => {
    // Arrange
    const screen = await renderContact();
    await expect
      .element(screen.getByRole("list", { name: "Files" }))
      .toBeVisible();

    // Act
    await screen.getByLabelText("Add files").upload(quote());

    // Assert
    await expect.element(screen.getByText("File added")).toBeVisible();
    await expect
      .element(
        screen
          .getByRole("list", { name: "Files" })
          .getByRole("link", { name: /quote\.pdf/ }),
      )
      .toBeVisible();
  });

  it("removes a file but keeps the text of the note it came with", async () => {
    // Arrange
    const screen = await renderContact();
    await screen.getByRole("button", { name: "Remove contract.pdf" }).click();

    // Act
    await screen.getByRole("button", { name: "Remove", exact: true }).click();

    // Assert
    await expect.element(screen.getByText("File removed")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Remove contract.pdf" }).query(),
    ).toBeNull();
    await expect.element(screen.getByText("Signed the contract")).toBeVisible();
  });
});

describe("Contact files on a phone", () => {
  beforeEach(() => {
    mockIsMobile.mockReturnValue(true);
  });

  it("shows the files in their own tab and adds new ones", async () => {
    // Arrange
    const screen = await renderContact();
    await screen.getByRole("tab", { name: "Files" }).click();
    await expect
      .element(screen.getByRole("link", { name: /contract\.pdf/ }))
      .toBeVisible();

    // Act
    await screen.getByLabelText("Add files").upload(quote());

    // Assert
    await expect
      .element(screen.getByRole("link", { name: /quote\.pdf/ }))
      .toBeVisible();
  });

  it("removes a file that was all its note held", async () => {
    // Arrange
    const screen = await renderContact();
    await screen.getByRole("tab", { name: "Files" }).click();
    await screen.getByRole("button", { name: "Remove storefront.jpg" }).click();

    // Act
    await screen.getByRole("button", { name: "Remove", exact: true }).click();

    // Assert
    await expect.element(screen.getByText("File removed")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /storefront\.jpg/ }).query(),
    ).toBeNull();
  });

  it("names the files a note holds in the notes list", async () => {
    // Arrange, Act
    const screen = await renderContact();

    // Assert
    await expect.element(screen.getByText("storefront.jpg")).toBeVisible();
    await expect.element(screen.getByText("contract.pdf")).toBeVisible();
  });

  it("opens the note sheet from the Add a note button above the notes", async () => {
    // Arrange
    const screen = await renderContact();

    // Act
    await screen.getByRole("button", { name: "Add a note" }).click();

    // Assert
    await expect
      .element(screen.getByText("Create note for Ada Lovelace"))
      .toBeVisible();
  });
});
