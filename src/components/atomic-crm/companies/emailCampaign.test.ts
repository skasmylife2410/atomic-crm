import { describe, expect, it } from "vitest";

import { batchesOf, mailtoFor, recipientsOf } from "./emailCampaign";

describe("email campaign", () => {
  it("keeps one valid address per business and drops repeats and blanks", () => {
    // Act
    const recipients = recipientsOf([
      { name: "Glam Nails", email: " Info@GlamNails.com " },
      { name: "Glam Nails (2nd shop)", email: "info@glamnails.com" },
      { name: "No email", email: null },
      { name: "Typo", email: "not-an-email" },
    ]);

    // Assert
    expect(recipients).toEqual([
      { name: "Glam Nails", email: "info@glamnails.com" },
    ]);
  });

  it("splits a long list into mail-app sized batches", () => {
    const items = Array.from({ length: 65 }, (_, i) => i);
    expect(batchesOf(items, 30).map((b) => b.length)).toEqual([30, 30, 5]);
    expect(batchesOf([], 30)).toEqual([]);
  });

  it("opens the mail app with everyone in BCC and the text readable", () => {
    // Act
    const link = mailtoFor(
      [
        { name: "A", email: "a@example.com" },
        { name: "B", email: "b@example.com" },
      ],
      "Your new website",
      "Hi there,\nHere is the preview.",
    );

    // Assert
    expect(link.startsWith("mailto:?")).toBe(true);
    const params = new URLSearchParams(link.slice("mailto:?".length));
    expect(params.get("bcc")).toBe("a@example.com,b@example.com");
    expect(params.get("subject")).toBe("Your new website");
    expect(params.get("body")).toBe("Hi there,\nHere is the preview.");
    expect(link).not.toContain("+");
  });
});
