import jsonExport from "jsonexport/dist";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { useDataProvider, useNotify } from "ra-core";
import { useState } from "react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";

import { useConfigurationContext } from "../../root/ConfigurationContext";
import { ImportPage } from "../../misc/ImportPage";
import {
  BACKUP_RESOURCES,
  buildBackup,
  datedFileName,
  downloadFile,
  fetchAll,
  flattenForCsv,
  type BackupResource,
} from "./backup";
import { ToolPanel } from "./ToolLayout";

const SPREADSHEETS: { resource: string; label: string }[] = [
  { resource: "contacts", label: "Contacts" },
  { resource: "companies", label: "Companies" },
  { resource: "deals", label: "Deals" },
  { resource: "tasks", label: "Tasks" },
  { resource: "websites", label: "Websites" },
];

const toCsv = (rows: Record<string, unknown>[]) =>
  new Promise<string>((resolve, reject) =>
    jsonExport(rows, (error: Error | null, csv: string) =>
      error ? reject(error) : resolve(csv),
    ),
  );

/** Download everything as one backup file, or one list as a spreadsheet. */
export const BackupTool = ({ isMobile }: { isMobile: boolean }) => {
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const { title } = useConfigurationContext();
  const [busy, setBusy] = useState<string | null>(null);

  const downloadBackup = async () => {
    setBusy("backup");
    try {
      const now = new Date();
      const tables = Object.fromEntries(
        await Promise.all(
          BACKUP_RESOURCES.map(async (resource) => [
            resource,
            await fetchAll(dataProvider, resource),
          ]),
        ),
      ) as Record<BackupResource, Awaited<ReturnType<typeof fetchAll>>>;
      const { data: configuration } = await dataProvider.getOne(
        "configuration",
        { id: 1 },
      );
      const backup = {
        ...buildBackup(tables, { title, exportedAt: now }),
        configuration: configuration?.config ?? null,
      };
      downloadFile(
        JSON.stringify(backup, null, 2),
        datedFileName("crm-backup", now, "json"),
        "application/json",
      );
      notify("Backup downloaded", { type: "success" });
    } catch {
      notify("Could not make the backup. Try again.", { type: "error" });
    } finally {
      setBusy(null);
    }
  };

  const downloadSpreadsheet = async (resource: string) => {
    setBusy(resource);
    try {
      const rows = (await fetchAll(dataProvider, resource)).map(flattenForCsv);
      const csv = await toCsv(rows);
      downloadFile(
        csv,
        datedFileName(resource, new Date(), "csv"),
        "text/csv;charset=utf-8",
      );
    } catch {
      notify("Could not export that list. Try again.", { type: "error" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <ToolPanel
        title="Full backup"
        description="Every contact, company, deal, task, note, tag, website and teammate, plus your settings, in one file. Keep a copy somewhere safe."
      >
        <div className="p-4">
          <Button
            onClick={downloadBackup}
            disabled={busy !== null}
            className={isMobile ? "h-11 w-full" : undefined}
          >
            <Download />
            {busy === "backup" ? "Preparing backup…" : "Download backup"}
          </Button>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Spreadsheets"
        description="One list as a CSV file, to open in Excel, Numbers or Google Sheets."
      >
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">
          {SPREADSHEETS.map(({ resource, label }) => (
            <Button
              key={resource}
              variant="outline"
              onClick={() => downloadSpreadsheet(resource)}
              disabled={busy !== null}
              className="justify-start"
            >
              <FileSpreadsheet />
              {busy === resource ? "Exporting…" : label}
            </Button>
          ))}
        </div>
      </ToolPanel>

      {isMobile ? null : (
        <ToolPanel
          title="Import"
          description="Bring contacts, companies or deals in from a CSV file."
          actions={
            <Link
              to={ImportPage.path}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Upload />
              Import data
            </Link>
          }
        />
      )}
    </div>
  );
};
