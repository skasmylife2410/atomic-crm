import { mailHref, outcomeLabel, smsHref } from "./interactionKinds";

describe("smsHref", () => {
  it("keeps only the digits so the Messages app finds the thread", () => {
    expect(smsHref("(773) 555-0001")).toBe("sms:7735550001");
  });

  it("carries a prefilled message in the body parameter", () => {
    expect(smsHref("773-555-0001", "Hi Glam Nails, it's Sam")).toBe(
      "sms:7735550001?&body=Hi%20Glam%20Nails%2C%20it's%20Sam",
    );
  });
});

describe("mailHref", () => {
  it("opens a plain address when there is nothing to prefill", () => {
    expect(mailHref("hi@glamnails.example")).toBe(
      "mailto:hi@glamnails.example",
    );
  });

  it("writes spaces as %20 so mail apps show them as spaces", () => {
    expect(mailHref("hi@glamnails.example", "A website", "Hi there")).toBe(
      "mailto:hi@glamnails.example?subject=A%20website&body=Hi%20there",
    );
  });
});

describe("outcomeLabel", () => {
  it("gives the plain words for a stored outcome", () => {
    expect(outcomeLabel("call", "no_answer")).toBe("No answer");
  });

  it("returns null for an outcome the kind does not have", () => {
    expect(outcomeLabel("text", "voicemail")).toBeNull();
    expect(outcomeLabel("visit", null)).toBeNull();
  });
});
