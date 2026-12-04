import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Upload } from "lucide-react";
import { useDataProvider, useGetList, useNotify } from "ra-core";
import { useState } from "react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { mergeScans, scanRegistryFile } from "../../calling/registryFile";
import {
  planScrub,
  scrubSummary,
  wantedNumbers,
} from "../../calling/registryScrub";
import { runSummary } from "../../calling/dncLookup";
import type { CrmDataProvider } from "../../providers/types";
import type { Company } from "../../types";
import { StateDot, ToolMessage, ToolPanel } from "./ToolLayout";

const REGISTRY_URL = "https://telemarketing.donotcall.gov/";

const STEPS = [
  "Register as a seller on the registry site. The first five area codes are free each year; Chicago is 312, 773 and 708.",
  "Download the full list for each area code as a flat text file (one number per line).",
  "Choose the files here. They are read on this device and never uploaded. Do it again every 31 days, as the rules ask.",
];

const checkedOn = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

/** Checks every business number against the registry files the owner downloaded. */
export const DoNotCallTool = () => {
  const { data, isPending, error } = useGetList<Company>("companies", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "name", order: "ASC" },
  });
  const dataProvider = useDataProvider<CrmDataProvider>();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const [progress, setProgress] = useState<string | null>(null);
  const companies = data ?? [];

  const check = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const wanted = wantedNumbers(companies);
    try {
      const scans = [];
      for (const file of Array.from(files)) {
        setProgress(`Reading ${file.name}…`);
        scans.push(
          await scanRegistryFile(file, wanted, (count) =>
            setProgress(`${file.name}: ${count.toLocaleString()} numbers read`),
          ),
        );
      }
      const scan = mergeScans(scans);
      if (scan.count === 0) {
        notify(
          "That file holds no phone numbers. Use the flat text full list.",
          {
            type: "warning",
          },
        );
        return;
      }
      const plan = planScrub(companies, scan, new Date().toISOString());
      setProgress("Saving…");
      if (plan.listedIds.length > 0) {
        await dataProvider.updateMany("companies", {
          ids: plan.listedIds,
          data: { on_dnc_registry: true, dnc_checked_at: plan.checkedAt },
        });
      }
      if (plan.clearIds.length > 0) {
        await dataProvider.updateMany("companies", {
          ids: plan.clearIds,
          data: { on_dnc_registry: false, dnc_checked_at: plan.checkedAt },
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      const checked = plan.listedIds.length + plan.clearIds.length;
      notify(
        `Checked ${checked} ${checked === 1 ? "business" : "businesses"}: ${plan.listedIds.length} on the list` +
          (plan.skipped > 0
            ? `, ${plan.skipped} outside these area codes`
            : ""),
        { type: "info" },
      );
    } catch {
      notify("Could not read that file. Use the flat text full list.", {
        type: "error",
      });
    } finally {
      setProgress(null);
    }
  };

  if (isPending) return <Skeleton className="h-64 rounded-xl" />;
  if (error) {
    return (
      <ToolPanel>
        <ToolMessage>Could not load your businesses. Try again.</ToolMessage>
      </ToolPanel>
    );
  }

  const summary = scrubSummary(companies);
  const flagged = companies.filter((c) => c.do_not_call || c.do_not_email);

  return (
    <div className="flex flex-col gap-4">
      <ToolPanel
        title="National Do Not Call list"
        description={
          summary.lastCheckedAt
            ? `Last checked ${checkedOn(summary.lastCheckedAt)}`
            : "Never checked"
        }
        actions={
          <label
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "cursor-pointer",
              progress && "pointer-events-none opacity-50",
            )}
          >
            <Upload />
            {progress ? "Checking…" : "Check a registry file"}
            <input
              type="file"
              accept=".txt,text/plain"
              multiple
              disabled={progress !== null}
              className="sr-only"
              onChange={(e) => {
                void check(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        }
      >
        <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
          <Stat label="With a number" value={summary.withNumber} />
          <Stat label="Checked" value={summary.checked} />
          <Stat label="On the list" value={summary.listed} />
          <Stat label="Not checked yet" value={summary.unchecked} />
        </dl>
        <p
          role={progress ? "status" : undefined}
          className="border-t px-4 py-3 text-sm text-muted-foreground"
        >
          {progress ??
            "Calls to a business line are mostly outside the list, but owners' cell numbers are not, so check anyway."}
        </p>
      </ToolPanel>

      <AutomaticCheck />

      <ToolPanel title="How to get the list">
        <ol className="list-decimal space-y-2 px-4 py-3 pl-9 text-sm">
          {STEPS.map((step, index) => (
            <li key={index}>
              {index === 0 ? (
                <>
                  Register as a seller at{" "}
                  <a
                    href={REGISTRY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:no-underline"
                  >
                    telemarketing.donotcall.gov
                  </a>
                  . {step.slice(step.indexOf("The first"))}
                </>
              ) : (
                step
              )}
            </li>
          ))}
        </ol>
      </ToolPanel>

      <ToolPanel
        title="Your own lists"
        description="Businesses marked do not call or do not email on their page. Keep these for five years."
      >
        {flagged.length === 0 ? (
          <ToolMessage>Nobody has asked you to stop yet.</ToolMessage>
        ) : (
          <ul className="divide-y">
            {flagged.map((company) => (
              <li
                key={company.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                <StateDot state="bad" />
                <Link
                  to={`/companies/${company.id}/show`}
                  className="min-w-0 flex-1 truncate font-medium underline-offset-4 hover:underline"
                >
                  {company.name}
                </Link>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {[
                    company.do_not_call ? "Do not call" : null,
                    company.do_not_email ? "Do not email" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </ToolPanel>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="bg-card px-4 py-3">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
  </div>
);

const CONNECT_STEPS = [
  "Open an account with a Do Not Call lookup service that sells checks one number at a time (RealPhoneValidation's DNC Lookup is the one this is built for; a few cents per number, no subscription).",
  "Copy its API token into the CRM's secrets as DNC_API_TOKEN, and a long random value as DNC_CRON_SECRET for the nightly job.",
  "Turn on the nightly job with the SQL in docs/automatic-do-not-call.md. From then on every number is re-checked within 31 days, as the rules ask.",
];

/** Automatic lookups through a vendor, instead of the registry files: status, Check now, and how to connect. */
const AutomaticCheck = () => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const queryClient = useQueryClient();
  const notify = useNotify();
  const status = useQuery({
    queryKey: ["dnc_lookup", "status"],
    queryFn: () => dataProvider.getDncLookupStatus(),
    retry: false,
  });
  const check = useMutation({
    mutationFn: () => dataProvider.runDncLookup(),
    onSuccess: async (run) => {
      await queryClient.invalidateQueries({ queryKey: ["companies"] });
      await queryClient.invalidateQueries({ queryKey: ["dnc_lookup"] });
      notify(runSummary(run), { type: run.errors > 0 ? "warning" : "info" });
    },
    onError: () =>
      notify("The check could not run. Try again in a minute.", {
        type: "error",
      }),
  });
  const configured = status.data?.configured ?? false;
  const scheduled = status.data?.scheduled ?? false;
  const pending = status.data?.pending;
  const state = status.isError
    ? "bad"
    : configured && scheduled
      ? "good"
      : configured
        ? "warning"
        : "idle";
  const words = status.isPending
    ? "Checking…"
    : status.isError
      ? "Could not reach the check."
      : !configured
        ? "Not connected. Numbers are checked only when you load a registry file."
        : scheduled
          ? "Connected. Runs every night; nothing to do."
          : "Connected. Check now works; the nightly job is not turned on yet.";

  return (
    <ToolPanel
      title="Automatic check"
      description={
        pending != null && configured
          ? `${pending} ${pending === 1 ? "number" : "numbers"} waiting for a check`
          : "Each number checked by a lookup service, every 31 days, by itself"
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          disabled={!configured || check.isPending}
          onClick={() => check.mutate()}
        >
          <RefreshCw className={check.isPending ? "animate-spin" : undefined} />
          {check.isPending ? "Checking…" : "Check now"}
        </Button>
      }
    >
      <p className="flex items-center gap-2 px-4 py-3 text-sm">
        <StateDot state={state} />
        <span className={configured ? undefined : "text-muted-foreground"}>
          {words}
        </span>
      </p>
      {!configured && !status.isPending ? (
        <ol className="list-decimal space-y-2 border-t px-4 py-3 pl-9 text-sm text-muted-foreground">
          {CONNECT_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
    </ToolPanel>
  );
};
