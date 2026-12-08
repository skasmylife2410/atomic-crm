import { describe, expect, it } from "vitest";

import { previewLinkFor, previewMessage, previewSlug } from "./previewLinks";

const PREVIEW = "https://design.coversmart.io/p/";

describe("previewSlug", () => {
  it("reads the demo name from a Killer Design demo address", () => {
    expect(
      previewSlug("https://los-cachitos.skasmylife2410.workers.dev/"),
    ).toBe("los-cachitos");
  });

  it("refuses sites that are not Killer Design demos", () => {
    expect(previewSlug("https://lupitasbakery.com/")).toBeNull();
    expect(
      previewSlug("https://evil.skasmylife2410.workers.dev.example.com/"),
    ).toBeNull();
    expect(
      previewSlug("http://los-cachitos.skasmylife2410.workers.dev/"),
    ).toBeNull();
    expect(previewSlug("not a url")).toBeNull();
    expect(previewSlug(undefined)).toBeNull();
  });
});

describe("previewLinkFor", () => {
  it("opens the US plans by default and ties them to the deal", () => {
    expect(
      previewLinkFor(
        "https://los-cachitos.skasmylife2410.workers.dev/",
        12,
        "Thayra Romo",
      ),
    ).toBe(`${PREVIEW}los-cachitos?d=12&b=Thayra+Romo`);
  });

  it("opens the Colombia plans with l=co", () => {
    expect(
      previewLinkFor(
        "https://los-cachitos.skasmylife2410.workers.dev/",
        null,
        "Thayra Romo",
        "co",
      ),
    ).toBe(`${PREVIEW}los-cachitos?b=Thayra+Romo&l=co`);
  });

  it("has no link for a site that is not a demo", () => {
    expect(
      previewLinkFor("https://lupitasbakery.com/", 12, "Lupita"),
    ).toBeNull();
  });
});

describe("previewMessage", () => {
  it("writes to Colombia in Spanish", () => {
    expect(previewMessage("LINK", "Website – Thayra Romo", "co")).toBe(
      'Página web de Thayra Romo: aquí está la vista previa. ¿Le gusta? Toque "Ver planes" para escoger un plan: LINK',
    );
  });

  it("writes to the US in English", () => {
    expect(previewMessage("LINK", "Website – Thayra Romo")).toBe(
      'Thayra Romo website – here is your preview. Like it? Tap "See plans" to pick a plan: LINK',
    );
  });
});
