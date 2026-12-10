import { lorem, random } from "faker/locale/en_US";

import type { Website, WebsiteKind, WebsiteStatus } from "../../../types";
import type { Db } from "./types";
import { randomDate } from "./utils";

const NB_CLIENT_SITES = 9;

const statuses: WebsiteStatus[] = [
  "live",
  "live",
  "preview",
  "preview",
  "draft",
  "archived",
];

// A demo built for a business lives on the demo host, which is what makes it
// sendable with plans: see previewSlug.
const demoUrl = (businessName: string) => {
  const slug = businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `https://${slug || "demo"}-demo.skasmylife2410.workers.dev`;
};

export const generateWebsites = (db: Db): Website[] => {
  const agencySite: Website = {
    id: 0,
    name: "Our agency site",
    url: "https://example.com",
    kind: "own",
    status: "live",
    description: "The site clients find us through.",
    sales_id: 0,
    created_at: randomDate().toISOString(),
  };
  const clientSites = Array.from(Array(NB_CLIENT_SITES).keys()).map<Website>(
    (index) => {
      const company = random.arrayElement(db.companies);
      const kind: WebsiteKind = index % 3 === 0 ? "client" : "sample";
      return {
        id: index + 1,
        name: `${company.name} ${kind === "client" ? "website" : "sample"}`,
        url:
          kind === "sample"
            ? demoUrl(company.name)
            : company.website || "https://example.com",
        kind,
        status: random.arrayElement(statuses),
        company_id: company.id,
        description: lorem.sentence(),
        sales_id: company.sales_id ?? 0,
        created_at: randomDate().toISOString(),
      };
    },
  );
  return [agencySite, ...clientSites];
};
