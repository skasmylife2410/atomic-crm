import { RefreshCw } from "lucide-react";
import { useGetList } from "ra-core";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import type { Identifier } from "ra-core";
import type { Website } from "../../types";
import { websiteHost } from "../../websites/websitePortfolio";
import { websiteStatus } from "../../websites/websiteStatuses";
import { checkSite, SLOW_MS, type SiteCheckResult } from "./siteCheck";
import { StateDot, ToolMessage, ToolPanel } from "./ToolLayout";

const describe = (result: SiteCheckResult | undefined) => {
  if (!result) return { dot: "idle" as const, text: "Not checked yet" };
  if (result.state === "checking")
    return { dot: "idle" as const, text: "Checking…" };
  if (result.state === "down")
    return { dot: "bad" as const, text: "No answer" };
  const seconds = (result.ms / 1000).toFixed(1);
  return result.ms > SLOW_MS
    ? { dot: "warning" as const, text: `Slow · ${seconds} s` }
    : { dot: "good" as const, text: `Up · ${result.ms} ms` };
};

/** Pings every website that is not archived, on open and on demand. */
export const WebsiteMonitorTool = () => {
  const { data, isPending, error } = useGetList<Website>("websites", {
    pagination: { page: 1, perPage: 500 },
    sort: { field: "name", order: "ASC" },
  });
  const [results, setResults] = useState<Record<string, SiteCheckResult>>({});
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const hasRun = useRef(false);
  const sites = useMemo(
    () =>
      (data ?? []).filter((website) => websiteStatus(website) !== "archived"),
    [data],
  );

  const runChecks = useCallback(async (targets: Website[]) => {
    setResults(
      Object.fromEntries(
        targets.map((site) => [
          String(site.id),
          { state: "checking" } as SiteCheckResult,
        ]),
      ),
    );
    await Promise.all(
      targets.map(async (site) => {
        const result = await checkSite(site.url);
        setResults((previous) => ({ ...previous, [String(site.id)]: result }));
      }),
    );
    setCheckedAt(new Date());
  }, []);

  useEffect(() => {
    if (hasRun.current || isPending || sites.length === 0) return;
    hasRun.current = true;
    void runChecks(sites);
  }, [isPending, sites, runChecks]);

  if (isPending) return <Skeleton className="h-64 rounded-xl" />;
  if (error) {
    return (
      <ToolPanel>
        <ToolMessage>Could not load your websites. Try again.</ToolMessage>
      </ToolPanel>
    );
  }

  const isChecking = Object.values(results).some(
    (result) => result.state === "checking",
  );
  const down = sites.filter(
    (site) => results[String(site.id)]?.state === "down",
  ).length;

  return (
    <ToolPanel
      title={
        isChecking
          ? "Checking your sites…"
          : checkedAt
            ? down > 0
              ? `${down} ${down === 1 ? "site" : "sites"} not answering`
              : "Every site answered"
            : "Your sites"
      }
      description={
        checkedAt && !isChecking
          ? `Checked at ${checkedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}. Archived sites are skipped.`
          : "Each site is opened from this device. Archived sites are skipped."
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => runChecks(sites)}
          disabled={isChecking || sites.length === 0}
        >
          <RefreshCw className={isChecking ? "animate-spin" : undefined} />
          Check again
        </Button>
      }
    >
      {sites.length === 0 ? (
        <ToolMessage>No websites to check yet.</ToolMessage>
      ) : (
        <ul className="divide-y">
          {sites.map((site) => (
            <MonitorRow
              key={site.id}
              site={site}
              result={results[String(site.id)]}
            />
          ))}
        </ul>
      )}
    </ToolPanel>
  );
};

const MonitorRow = ({
  site,
  result,
}: {
  site: Website & { id: Identifier };
  result: SiteCheckResult | undefined;
}) => {
  const { dot, text } = describe(result);
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <StateDot state={dot} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{site.name}</p>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          {websiteHost(site.url)}
        </a>
      </div>
      <span className="shrink-0 text-sm tabular-nums">{text}</span>
    </li>
  );
};
