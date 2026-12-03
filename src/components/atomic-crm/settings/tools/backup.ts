import type { DataProvider, RaRecord } from "ra-core";

export const BACKUP_RESOURCES = [
  "contacts",
  "companies",
  "deals",
  "tasks",
  "contact_notes",
  "deal_notes",
  "tags",
  "websites",
  "sales",
] as const;

export type BackupResource = (typeof BACKUP_RESOURCES)[number];

const PAGE_SIZE = 1000;

// Only who people are and their role leave the CRM in a backup file.
const SALE_FIELDS = [
  "id",
  "first_name",
  "last_name",
  "email",
  "administrator",
  "disabled",
] as const;

/** Every row of a resource, page after page. */
export const fetchAll = async (
  dataProvider: DataProvider,
  resource: string,
): Promise<RaRecord[]> => {
  const rows: RaRecord[] = [];
  for (let page = 1; ; page += 1) {
    const { data, total } = await dataProvider.getList(resource, {
      pagination: { page, perPage: PAGE_SIZE },
      sort: { field: "id", order: "ASC" },
      filter: {},
    });
    rows.push(...data);
    if (data.length < PAGE_SIZE || (total != null && rows.length >= total)) {
      return rows;
    }
  }
};

export const redactSale = (sale: RaRecord) =>
  Object.fromEntries(
    SALE_FIELDS.filter((field) => field in sale).map((field) => [
      field,
      sale[field],
    ]),
  );

export const buildBackup = (
  tables: Record<BackupResource, RaRecord[]>,
  { title, exportedAt }: { title: string; exportedAt: Date },
) => ({
  format: "atomic-crm-backup",
  version: 1,
  title,
  exported_at: exportedAt.toISOString(),
  counts: Object.fromEntries(
    BACKUP_RESOURCES.map((resource) => [resource, tables[resource].length]),
  ),
  data: { ...tables, sales: tables.sales.map(redactSale) },
});

const cell = (value: unknown): string | number | boolean | null => {
  if (value == null) return null;
  if (Array.isArray(value)) {
    return value.every((item) => typeof item !== "object" || item === null)
      ? value.join(", ")
      : JSON.stringify(value);
  }
  if (typeof value === "object") return JSON.stringify(value);
  return value as string | number | boolean;
};

/** One spreadsheet row per record: lists joined, nested values kept as JSON. */
export const flattenForCsv = (record: RaRecord) =>
  Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key, cell(value)]),
  );

export const datedFileName = (name: string, date: Date, extension: string) =>
  `${name}-${date.toISOString().slice(0, 10)}.${extension}`;

export const downloadFile = (
  content: string,
  fileName: string,
  type: string,
) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};
