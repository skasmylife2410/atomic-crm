import { describe, expect, it } from "vitest";

import type { Company, Deal, Website } from "../types";
import {
  agoLabel,
  buildSendBoard,
  closedStagesOf,
  demoLabel,
  demoSummary,
  sentStageOf,
} from "./sendBoard";

const STAGES = [
  { value: "not-contacted", label: "Not contacted" },
  { value: "follow-up", label: "Follow up" },
  { value: "demo-sent", label: "Demo sent" },
  { value: "won", label: "Won" },
  { value: "not-interested", label: "Not interested" },
];

const company = (id: number, name: string) => ({ id, name }) as Company;

const deal = (id: number, companyId: number, stage: string) =>
  ({
    id,
    company_id: companyId,
    stage,
    updated_at: "2026-12-01T10:00:00Z",
  }) as Deal;

const demo = (id: number, companyId: number | null, more = {}) =>
  ({
    id,
    name: `Demo ${id}`,
    url: `https://demo-${id}.skasmylife2410.workers.dev`,
    kind: "sample",
    status: "preview",
    company_id: companyId,
    created_at: `2026-12-0${id}T09:00:00Z`,
    ...more,
  }) as Website;

const board = (
  input: Partial<Parameters<typeof buildSendBoard>[0]> & {
    deals?: Deal[];
  },
) =>
  buildSendBoard({
    companies: [],
    dealByCompany: new Map(
      (input.deals ?? []).map((d) => [d.company_id, d] as const),
    ),
    websites: [],
    payments: [],
    sent: [],
    stages: STAGES,
    wonStages: ["won"],
    ...input,
  });

const names = (list: { company: Company }[]) =>
  list.map((business) => business.company.name);

describe("buildSendBoard", () => {
  it("lists a business with a demo and nothing sent as ready, newest demo first", () => {
    // Arrange
    const companies = [company(1, "Dorthy's Spa"), company(2, "The Arch")];

    // Act
    const result = board({
      companies,
      deals: [deal(10, 1, "not-contacted")],
      websites: [demo(1, 1), demo(2, 2)],
    });

    // Assert: The Arch has no card yet and still counts; its demo is newer.
    expect(names(result.ready)).toEqual(["The Arch", "Dorthy's Spa"]);
    expect(result.waiting).toEqual([]);
  });

  it("keeps a business in the sent stage waiting until a payment arrives, longest wait first", () => {
    // Arrange
    const companies = [company(1, "Dorthy's Spa"), company(2, "The Arch")];
    const deals = [deal(10, 1, "demo-sent"), deal(11, 2, "demo-sent")];

    // Act
    const result = board({
      companies,
      deals,
      websites: [demo(1, 1), demo(2, 2)],
      sent: [
        { company_id: 1, date: "2026-12-08T15:00:00Z" },
        { company_id: 2, date: "2026-12-03T15:00:00Z" },
        { company_id: 2, date: "2026-12-02T15:00:00Z" },
      ],
    });

    // Assert
    expect(names(result.waiting)).toEqual(["The Arch", "Dorthy's Spa"]);
    expect(result.waiting[0].sentAt).toBe("2026-12-03T15:00:00Z");
    expect(result.ready).toEqual([]);
  });

  it("moves a business to paid once a payment lands on its card, and ignores failed ones", () => {
    // Arrange
    const companies = [company(1, "Dorthy's Spa"), company(2, "The Arch")];
    const deals = [deal(10, 1, "demo-sent"), deal(11, 2, "demo-sent")];

    // Act
    const result = board({
      companies,
      deals,
      payments: [
        {
          deal_id: 10,
          status: "paid",
          paid_at: "2026-12-09T12:00:00Z",
          created_at: "2026-12-09T12:00:00Z",
        },
        {
          deal_id: 11,
          status: "failed",
          paid_at: null,
          created_at: "2026-12-09T12:00:00Z",
        },
      ],
    });

    // Assert
    expect(names(result.paid)).toEqual(["Dorthy's Spa"]);
    expect(names(result.waiting)).toEqual(["The Arch"]);
  });

  it("does not call a demo ready when it is archived, ours, not a Killer Design demo, or the deal is closed", () => {
    // Arrange
    const companies = [
      company(1, "Archived Demo Co"),
      company(2, "Custom Domain Co"),
      company(3, "Sexy Nails"),
      company(4, "No Site Co"),
    ];

    // Act
    const result = board({
      companies,
      deals: [deal(12, 3, "not-interested")],
      websites: [
        demo(1, 1, { status: "archived" }),
        demo(2, 2, { url: "https://customdomain.com" }),
        demo(3, 3),
        demo(4, null, { kind: "own" }),
      ],
    });

    // Assert
    expect(result.ready).toEqual([]);
    expect(names(result.others)).toEqual([
      "Archived Demo Co",
      "Custom Domain Co",
      "Sexy Nails",
      "No Site Co",
    ]);
    // The demo can still be sent again by hand.
    expect(result.byCompany.get(3)?.demos).toHaveLength(1);
  });
});

describe("stages", () => {
  it("finds the stage a send moves a card to", () => {
    expect(sentStageOf(STAGES)).toBe("demo-sent");
    expect(
      sentStageOf([
        { value: "opportunity", label: "Opportunity" },
        { value: "proposal-sent", label: "Proposal Sent" },
      ]),
    ).toBe("proposal-sent");
    expect(sentStageOf([{ value: "new", label: "New" }])).toBeUndefined();
  });

  it("treats won and every stage after it as closed", () => {
    expect([...closedStagesOf(STAGES, ["won"])]).toEqual([
      "won",
      "not-interested",
    ]);
  });
});

describe("demo names", () => {
  it("drops the business a demo is already listed under", () => {
    expect(demoLabel("Dorthy's Spa – rose spa", "Dorthy's Spa")).toBe(
      "Rose spa",
    );
    // The site was named after a shorter form of the business.
    expect(
      demoLabel("The Arch - threading studio", "The Arch Threading & Beyond"),
    ).toBe("Threading studio");
  });

  it("keeps a name that does not start with the business", () => {
    expect(demoLabel("Bakery menu", "Acme Bakery")).toBe("Bakery menu");
    expect(demoLabel("Botanical – green", "Dorthy's Spa")).toBe(
      "Botanical – green",
    );
  });

  it("names the newest demo and counts the others", () => {
    // Arrange
    const result = board({
      companies: [company(1, "Dorthy's Spa")],
      websites: [
        demo(1, 1, { name: "Dorthy's Spa – rose spa" }),
        demo(2, 1, { name: "Dorthy's Spa – botanical" }),
      ],
    });

    // Act
    const summary = demoSummary(result.ready[0]);

    // Assert
    expect(summary).toBe("Botanical + 1 more");
  });
});

describe("agoLabel", () => {
  const now = new Date(2026, 11, 10, 9, 0);

  it("counts calendar days, not hours", () => {
    expect(agoLabel(new Date(2026, 11, 10, 8, 0).toISOString(), now)).toBe(
      "today",
    );
    expect(agoLabel(new Date(2026, 11, 9, 23, 0).toISOString(), now)).toBe(
      "yesterday",
    );
    expect(agoLabel(new Date(2026, 11, 7, 12, 0).toISOString(), now)).toBe(
      "3 days ago",
    );
    expect(agoLabel(new Date(2026, 9, 2, 12, 0).toISOString(), now)).toBe(
      "Oct 2",
    );
  });
});
