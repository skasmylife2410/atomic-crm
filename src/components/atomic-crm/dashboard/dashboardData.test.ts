import { describe, expect, it } from "vitest";

import type { Company } from "../types";
import { buildSmartLists, countDue, summarizeStages } from "./dashboardData";

const company = (id: number, lead_status: Company["lead_status"]) =>
  ({ id, name: `Business ${id}`, lead_status }) as Company;

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

describe("dashboard data", () => {
  it("puts rated businesses with no open follow-up in No next step", () => {
    // Arrange
    const companies = [
      company(1, "green"),
      company(2, "warm"),
      company(3, "yellow"),
      company(4, null),
    ];
    const openTasks = [{ company_id: 1 }, { company_id: null }];

    // Act
    const lists = buildSmartLists(companies, openTasks);

    // Assert
    const ids = (id: string) =>
      lists.find((list) => list.id === id)!.companies.map((c) => c.id);
    expect(lists.map((list) => list.id)).toEqual([
      "green",
      "warm",
      "call-next",
      "no-next-step",
      "yellow",
      "unrated",
    ]);
    expect(ids("green")).toEqual([1]);
    expect(ids("no-next-step")).toEqual([2, 3]);
    expect(ids("unrated")).toEqual([4]);
  });

  it("puts businesses with no website and a clear number in Call next", () => {
    // Arrange
    const companies = [
      { ...company(1, null), phone_number: "773-555-0001" },
      { ...company(2, null), phone_number: "773-555-0002", do_not_call: true },
      {
        ...company(3, "warm"),
        phone_number: "773-555-0003",
        website: "https://three.example",
      },
      { ...company(4, null), phone_number: "" },
    ];

    // Act
    const lists = buildSmartLists(companies, []);

    // Assert
    expect(
      lists.find((list) => list.id === "call-next")!.companies.map((c) => c.id),
    ).toEqual([1]);
  });

  it("counts follow-ups due by tonight, including late ones, but not tomorrow's", () => {
    // Act
    const result = countDue([
      { due_date: daysFromNow(-3) },
      { due_date: new Date().toISOString() },
      { due_date: daysFromNow(2) },
    ]);

    // Assert
    expect(result).toEqual({ due: 2, overdue: 1 });
  });

  it("totals deals per stage in the configured order, empty stages included", () => {
    // Act
    const stages = summarizeStages(
      [
        { value: "not-contacted", label: "Not contacted" },
        { value: "visited", label: "Visited" },
        { value: "won", label: "Won" },
      ],
      [
        { stage: "won", amount: 500 },
        { stage: "not-contacted", amount: 0 },
        { stage: "won", amount: 49 },
      ],
    );

    // Assert
    expect(
      stages.map(({ label, count, amount }) => [label, count, amount]),
    ).toEqual([
      ["Not contacted", 1, 0],
      ["Visited", 0, 0],
      ["Won", 2, 549],
    ]);
  });
});
