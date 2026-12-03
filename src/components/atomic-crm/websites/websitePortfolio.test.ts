import { describe, expect, it } from "vitest";

import type { Website } from "../types";
import {
  countBusinesses,
  countWebsitesByStatus,
  filterWebsites,
  groupWebsites,
  websiteHost,
} from "./websitePortfolio";

const buildWebsite = (overrides: Partial<Website>): Website => ({
  id: 1,
  name: "Site",
  url: "https://example.com",
  kind: "sample",
  status: "preview",
  created_at: "2026-12-01T10:00:00.000Z",
  ...overrides,
});

const companyNames = new Map([
  [1, "Sexy Nails Salon"],
  [2, "Ácme Bakery"],
]);

const nailsDemo = buildWebsite({
  id: 1,
  name: "Sexy Nails demo",
  url: "https://sexy-nails-demo.example.workers.dev",
  company_id: 1,
  status: "preview",
});
const nailsLive = buildWebsite({
  id: 2,
  name: "Sexy Nails site",
  url: "https://www.sexynails.example",
  company_id: 1,
  kind: "client",
  status: "live",
});
const bakery = buildWebsite({
  id: 3,
  name: "Bakery menu",
  company_id: 2,
  status: "draft",
});
const agency = buildWebsite({
  id: 4,
  name: "Killer Design",
  kind: "own",
  status: "live",
  description: "Bilingual websites for local businesses",
});
const loose = buildWebsite({ id: 5, name: "Pitch idea" });
const retired = buildWebsite({
  id: 6,
  name: "Old salon page",
  company_id: 1,
  status: "archived",
});

const all = [nailsDemo, nailsLive, bakery, agency, loose, retired];
const ids = (websites: Website[]) => websites.map((website) => website.id);

describe("groupWebsites", () => {
  it("puts your own sites first, then businesses A to Z, then sites with no business", () => {
    // Act
    const groups = groupWebsites(all, "business", companyNames);

    // Assert
    expect(groups.map((group) => group.label)).toEqual([
      "Your own sites",
      "Ácme Bakery",
      "Sexy Nails Salon",
      "No business yet",
    ]);
    expect(groups[2].companyId).toBe(1);
  });

  it("lists live sites first inside a business", () => {
    // Act
    const groups = groupWebsites(all, "business", companyNames);

    // Assert
    const nails = groups.find((group) => group.companyId === 1);
    expect(ids(nails!.websites)).toEqual([2, 1, 6]);
  });

  it("keeps an own site in your group even when it names a business", () => {
    // Arrange
    const ownWithCompany = { ...agency, company_id: 1 };

    // Act
    const groups = groupWebsites([ownWithCompany], "business", companyNames);

    // Assert
    expect(groups.map((group) => group.label)).toEqual(["Your own sites"]);
  });

  it("groups by status in pipeline order and skips empty statuses", () => {
    // Act
    const groups = groupWebsites(
      [loose, bakery, agency],
      "status",
      companyNames,
    );

    // Assert
    expect(groups.map((group) => group.label)).toEqual([
      "Live",
      "Preview",
      "In progress",
    ]);
  });

  it("groups by type with your own sites first", () => {
    // Act
    const groups = groupWebsites(all, "type", companyNames);

    // Assert
    expect(groups.map((group) => group.label)).toEqual([
      "Your own sites",
      "Client sites",
      "Samples",
    ]);
  });

  it("shows no group at all when nothing matches", () => {
    expect(groupWebsites([], "none", companyNames)).toEqual([]);
    expect(groupWebsites([], "business", companyNames)).toEqual([]);
  });
});

describe("filterWebsites", () => {
  it("hides archived sites unless archived is picked", () => {
    // Act
    const active = filterWebsites(
      all,
      { query: "", status: "active" },
      companyNames,
    );
    const archived = filterWebsites(
      all,
      { query: "", status: "archived" },
      companyNames,
    );

    // Assert
    expect(ids(active)).toEqual([1, 2, 3, 4, 5]);
    expect(ids(archived)).toEqual([6]);
  });

  it("finds a site by its business name, ignoring case and accents", () => {
    // Act
    const result = filterWebsites(
      all,
      { query: "acme", status: "active" },
      companyNames,
    );

    // Assert
    expect(ids(result)).toEqual([3]);
  });

  it("needs every word typed, across name, status and description", () => {
    // Act
    const liveNails = filterWebsites(
      all,
      { query: "nails live", status: "active" },
      companyNames,
    );
    const bilingual = filterWebsites(
      all,
      { query: "bilingual", status: "active" },
      companyNames,
    );

    // Assert
    expect(ids(liveNails)).toEqual([2]);
    expect(ids(bilingual)).toEqual([4]);
  });

  it("matches the link itself", () => {
    // Act
    const result = filterWebsites(
      all,
      { query: "workers.dev", status: "active" },
      companyNames,
    );

    // Assert
    expect(ids(result)).toEqual([1]);
  });
});

describe("counts", () => {
  it("counts each status and every site that is not archived", () => {
    expect(countWebsitesByStatus(all)).toEqual({
      active: 5,
      live: 2,
      preview: 2,
      draft: 1,
      archived: 1,
    });
  });

  it("treats a site saved before statuses existed as a preview", () => {
    // Arrange
    const legacy = { ...loose, status: undefined } as unknown as Website;

    // Assert
    expect(countWebsitesByStatus([legacy]).preview).toBe(1);
  });

  it("counts the businesses you built for, not your own sites", () => {
    expect(countBusinesses(all)).toBe(2);
  });
});

describe("websiteHost", () => {
  it("shows the domain without www", () => {
    expect(websiteHost("https://www.sexynails.example/book?x=1")).toBe(
      "sexynails.example",
    );
  });

  it("falls back to the text when it is not a link", () => {
    expect(websiteHost("not a link")).toBe("not a link");
  });
});
