import { describe, expect, it } from "vitest";
import { buildCompany, buildContact, buildDeal } from "@/test/StoryWrapper";

import type { Task } from "../../types";
import {
  companiesWithoutContacts,
  dealsPastClosingDate,
  duplicateContacts,
  openDeals,
  overdueTasks,
  pipelineValue,
  tasksDueToday,
  unreachableContacts,
} from "./workspaceHealth";

const NOW = new Date(2026, 11, 3, 15, 0);
const END_STAGES = ["won"];

const buildTask = (overrides: Partial<Task>): Task => ({
  id: 1,
  contact_id: 1,
  type: "call",
  text: "Call back",
  due_date: new Date(2026, 11, 3, 9, 0).toISOString(),
  done_date: null,
  ...overrides,
});

describe("deals", () => {
  const deals = [
    buildDeal({ id: 1, stage: "opportunity", amount: 500 }),
    buildDeal({ id: 2, stage: "won", amount: 900 }),
    buildDeal({ id: 3, stage: "lost", amount: 300 }),
    buildDeal({
      id: 4,
      stage: "proposal-sent",
      amount: 200,
      archived_at: "2026-11-01",
    }),
    buildDeal({ id: 5, stage: "proposal-sent", amount: 1000 }),
  ];

  it("counts only deals still being worked, not won, lost or archived ones", () => {
    expect(openDeals(deals, END_STAGES).map((deal) => deal.id)).toEqual([1, 5]);
    expect(pipelineValue(deals, END_STAGES)).toBe(1500);
  });

  it("flags open deals whose closing date has passed", () => {
    // Arrange
    const late = [
      buildDeal({ id: 1, expected_closing_date: "2026-12-01" }),
      buildDeal({ id: 2, expected_closing_date: "2026-12-03" }),
      buildDeal({ id: 3, expected_closing_date: null }),
      buildDeal({ id: 4, stage: "won", expected_closing_date: "2026-11-01" }),
    ];

    // Act
    const result = dealsPastClosingDate(late, END_STAGES, NOW);

    // Assert
    expect(result.map((deal) => deal.id)).toEqual([1]);
  });
});

describe("contacts", () => {
  it("groups contacts that share an email, ignoring case and spaces", () => {
    // Arrange
    const contacts = [
      buildContact({
        id: 1,
        email_jsonb: [{ email: "Luis@Example.com", type: "Work" }],
      }),
      buildContact({
        id: 2,
        email_jsonb: [{ email: " luis@example.com", type: "Home" }],
      }),
      buildContact({
        id: 3,
        email_jsonb: [{ email: "ana@example.com", type: "Work" }],
      }),
    ];

    // Act
    const duplicates = duplicateContacts(contacts);

    // Assert
    expect(duplicates).toHaveLength(1);
    expect(duplicates[0].email).toBe("luis@example.com");
    expect(duplicates[0].contacts.map((contact) => contact.id)).toEqual([1, 2]);
  });

  it("does not count one contact listing the same email twice", () => {
    // Arrange
    const contact = buildContact({
      email_jsonb: [
        { email: "ana@example.com", type: "Work" },
        { email: "ana@example.com", type: "Home" },
      ],
    });

    // Assert
    expect(duplicateContacts([contact])).toEqual([]);
  });

  it("finds contacts with neither an email nor a phone number", () => {
    // Arrange
    const contacts = [
      buildContact({ id: 1, email_jsonb: [], phone_jsonb: [] }),
      buildContact({
        id: 2,
        email_jsonb: [],
        phone_jsonb: [{ number: "773 555 0101", type: "Work" }],
      }),
      buildContact({ id: 3 }),
    ];

    // Assert
    expect(unreachableContacts(contacts).map((c) => c.id)).toEqual([1]);
  });
});

describe("tasks", () => {
  const tasks = [
    buildTask({ id: 1, due_date: new Date(2026, 11, 2, 18, 0).toISOString() }),
    buildTask({ id: 2 }),
    buildTask({
      id: 3,
      due_date: new Date(2026, 11, 1).toISOString(),
      done_date: new Date(2026, 11, 1).toISOString(),
    }),
    buildTask({ id: 4, due_date: new Date(2026, 11, 4).toISOString() }),
  ];

  it("calls a task overdue from the day after it was due, unless it is done", () => {
    expect(overdueTasks(tasks, NOW).map((task) => task.id)).toEqual([1]);
  });

  it("lists open tasks due today", () => {
    expect(tasksDueToday(tasks, NOW).map((task) => task.id)).toEqual([2]);
  });
});

it("finds companies with no contacts yet", () => {
  // Arrange
  const companies = [
    buildCompany({ id: 1, nb_contacts: 0 }),
    buildCompany({ id: 2, nb_contacts: 3 }),
  ];

  // Assert
  expect(companiesWithoutContacts(companies).map((c) => c.id)).toEqual([1]);
});
