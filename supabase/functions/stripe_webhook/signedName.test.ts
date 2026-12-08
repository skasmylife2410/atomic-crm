// @vitest-environment node
import { describe, expect, it } from "vitest";

import { signedNameFrom } from "./signedName";

const field = (key: string, value: unknown) => ({
  key,
  type: "text",
  label: { type: "custom", custom: "Full name (signature)" },
  text: { value },
});

describe("signedNameFrom", () => {
  it("returns the name typed in the signature field", () => {
    expect(signedNameFrom([field("signature", "Maria Lopez")])).toBe(
      "Maria Lopez",
    );
  });

  it("tidies stray spaces around and inside the name", () => {
    expect(signedNameFrom([field("signature", "  Maria   Lopez \n")])).toBe(
      "Maria Lopez",
    );
  });

  it("ignores other custom fields", () => {
    expect(
      signedNameFrom([
        field("company", "Lupita's Bakery"),
        field("signature", "Maria Lopez"),
      ]),
    ).toBe("Maria Lopez");
    expect(signedNameFrom([field("company", "Lupita's Bakery")])).toBeNull();
  });

  it("returns null when the checkout has no signature", () => {
    expect(signedNameFrom(undefined)).toBeNull();
    expect(signedNameFrom([])).toBeNull();
    expect(signedNameFrom([field("signature", "   ")])).toBeNull();
    expect(signedNameFrom([field("signature", null)])).toBeNull();
    expect(signedNameFrom([null, "signature"])).toBeNull();
  });

  it("cuts an overlong value instead of storing it whole", () => {
    expect(signedNameFrom([field("signature", "x".repeat(500))])).toHaveLength(
      120,
    );
  });
});
