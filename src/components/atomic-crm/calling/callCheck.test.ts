import { describe, expect, it } from "vitest";

import { callVerdict, canCall, isCallNext, phoneDigits } from "./callCheck";

describe("phoneDigits", () => {
  it("reads a ten-digit number however it is written", () => {
    expect(phoneDigits("(773) 555-1234")).toBe("7735551234");
    expect(phoneDigits("+1 773-555-1234")).toBe("7735551234");
    expect(phoneDigits("773.555.1234")).toBe("7735551234");
  });

  it("gives nothing for a missing or foreign number", () => {
    expect(phoneDigits("")).toBeUndefined();
    expect(phoneDigits(null)).toBeUndefined();
    expect(phoneDigits("+44 20 7946 0958")).toBeUndefined();
  });
});

describe("callVerdict", () => {
  it("puts the owner's own do-not-call mark before everything else", () => {
    expect(
      callVerdict({
        phone_number: "7735551234",
        do_not_call: true,
        on_dnc_registry: false,
      }),
    ).toBe("do-not-call");
  });

  it("blocks a number on the registry and clears one checked off it", () => {
    expect(
      callVerdict({ phone_number: "7735551234", on_dnc_registry: true }),
    ).toBe("on-registry");
    expect(
      callVerdict({ phone_number: "7735551234", on_dnc_registry: false }),
    ).toBe("ok");
  });

  it("says when a number was never checked, or there is none", () => {
    expect(
      callVerdict({ phone_number: "7735551234", on_dnc_registry: null }),
    ).toBe("unchecked");
    expect(callVerdict({ phone_number: "  " })).toBe("no-number");
  });
});

describe("canCall and isCallNext", () => {
  it("allows a dial when nothing says not to, even before a registry check", () => {
    expect(canCall({ phone_number: "7735551234" })).toBe(true);
    expect(canCall({ phone_number: "7735551234", do_not_call: true })).toBe(
      false,
    );
    expect(canCall({ phone_number: "" })).toBe(false);
  });

  it("puts a business with no website and a clear number on the call list", () => {
    expect(isCallNext({ phone_number: "7735551234", website: null })).toBe(
      true,
    );
    expect(
      isCallNext({ phone_number: "7735551234", website: "https://a.example" }),
    ).toBe(false);
    expect(
      isCallNext({
        phone_number: "7735551234",
        website: "",
        do_not_call: true,
      }),
    ).toBe(false);
  });
});
