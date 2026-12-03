import { describe, expect, it } from "vitest";

import {
  BACKUP_RESOURCES,
  buildBackup,
  datedFileName,
  fetchAll,
  flattenForCsv,
} from "./backup";

const emptyTables = () =>
  Object.fromEntries(BACKUP_RESOURCES.map((resource) => [resource, []])) as any;

describe("buildBackup", () => {
  it("keeps only who teammates are and their role, never passwords", () => {
    // Arrange
    const tables = {
      ...emptyTables(),
      sales: [
        {
          id: 1,
          first_name: "Luis",
          last_name: "Pena",
          email: "luis@example.com",
          administrator: false,
          disabled: false,
          password: "secret",
          user_id: "abc",
        },
      ],
    };

    // Act
    const backup = buildBackup(tables, {
      title: "My CRM",
      exportedAt: new Date("2026-12-03T10:00:00Z"),
    });

    // Assert
    expect(backup.data.sales).toEqual([
      {
        id: 1,
        first_name: "Luis",
        last_name: "Pena",
        email: "luis@example.com",
        administrator: false,
        disabled: false,
      },
    ]);
    expect(backup.counts.sales).toBe(1);
    expect(backup.exported_at).toBe("2026-12-03T10:00:00.000Z");
  });
});

describe("flattenForCsv", () => {
  it("joins plain lists and keeps nested values readable", () => {
    expect(
      flattenForCsv({
        id: 1,
        tags: [1, 2],
        email_jsonb: [{ email: "a@example.com", type: "Work" }],
        logo: { src: "x.png" },
        description: null,
      }),
    ).toEqual({
      id: 1,
      tags: "1, 2",
      email_jsonb: '[{"email":"a@example.com","type":"Work"}]',
      logo: '{"src":"x.png"}',
      description: null,
    });
  });
});

describe("fetchAll", () => {
  it("reads page after page until it has every row", async () => {
    // Arrange
    const rows = Array.from({ length: 2500 }, (_, id) => ({ id }));
    const dataProvider = {
      getList: async (_resource: string, { pagination }: any) => ({
        data: rows.slice(
          (pagination.page - 1) * pagination.perPage,
          pagination.page * pagination.perPage,
        ),
        total: rows.length,
      }),
    } as any;

    // Act
    const result = await fetchAll(dataProvider, "contacts");

    // Assert
    expect(result).toHaveLength(2500);
    expect(result.at(-1)).toEqual({ id: 2499 });
  });
});

it("names files after the day they were made", () => {
  expect(
    datedFileName("crm-backup", new Date("2026-12-03T10:00:00Z"), "json"),
  ).toBe("crm-backup-2026-12-03.json");
});
