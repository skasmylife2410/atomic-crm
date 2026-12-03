import { useCreatePath } from "ra-core";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../../root/ConfigurationContext";
import { websiteStatus } from "../../websites/websiteStatuses";
import { ToolMessage, ToolPanel } from "./ToolLayout";
import { useWorkspaceRecords } from "./useWorkspaceRecords";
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

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString()} ${count === 1 ? one : many}`;

const Stat = ({
  label,
  value,
  detail,
  to,
}: {
  label: string;
  value: string;
  detail?: string;
  to?: string;
}) => {
  const content = (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="min-h-4 truncate text-xs text-muted-foreground">
        {detail}
      </span>
    </>
  );
  const className =
    "flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 outline-none";
  return to ? (
    <Link
      to={to}
      className={cn(
        className,
        "transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
};

/** Workspace at a glance: what you have, what is due, what needs a look. */
export const OverviewTool = ({
  isMobile,
  openTool,
}: {
  isMobile: boolean;
  openTool: (id: string) => void;
}) => {
  const records = useWorkspaceRecords();
  const { currency, dealPipelineStatuses } = useConfigurationContext();
  const createPath = useCreatePath();
  const now = new Date();

  if (records.isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <Skeleton key={key} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }
  if (records.error) {
    return (
      <ToolPanel>
        <ToolMessage>Could not load your workspace. Try again.</ToolMessage>
      </ToolPanel>
    );
  }

  const money = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  });
  const open = openDeals(records.deals, dealPipelineStatuses);
  const dueToday = tasksDueToday(records.tasks, now);
  const overdue = overdueTasks(records.tasks, now);
  const liveSites = records.websites.filter(
    (website) => websiteStatus(website) === "live",
  );
  const activeTeam = records.sales.filter((sale) => !sale.disabled);
  const listPath = (resource: string) => createPath({ resource, type: "list" });

  const attention: { label: string; count: number }[] = [
    {
      label: "possible duplicate contacts",
      count: duplicateContacts(records.contacts).length,
    },
    {
      label: "contacts with no email or phone",
      count: unreachableContacts(records.contacts).length,
    },
    { label: "overdue tasks", count: overdue.length },
    {
      label: "deals past their closing date",
      count: dealsPastClosingDate(records.deals, dealPipelineStatuses, now)
        .length,
    },
    {
      label: "companies with no contacts",
      count: companiesWithoutContacts(records.companies).length,
    },
  ].filter((item) => item.count > 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat
          label="Contacts"
          value={records.totals.contacts.toLocaleString()}
          to={listPath("contacts")}
        />
        <Stat
          label="Companies"
          value={records.totals.companies.toLocaleString()}
          to={isMobile ? undefined : listPath("companies")}
        />
        <Stat
          label="Open deals"
          value={open.length.toLocaleString()}
          detail={`${money.format(pipelineValue(records.deals, dealPipelineStatuses))} in play`}
          to={isMobile ? undefined : listPath("deals")}
        />
        <Stat
          label="Tasks due today"
          value={dueToday.length.toLocaleString()}
          detail={
            overdue.length > 0 ? `${overdue.length} overdue` : "None overdue"
          }
          to={isMobile ? listPath("tasks") : "/"}
        />
        <Stat
          label="Live websites"
          value={liveSites.length.toLocaleString()}
          detail={`of ${plural(records.websites.length, "site")}`}
          to={listPath("websites")}
        />
        <Stat
          label="Team"
          value={activeTeam.length.toLocaleString()}
          detail={plural(
            activeTeam.filter((sale) => sale.administrator).length,
            "admin",
          )}
        />
      </div>

      <ToolPanel
        title={
          attention.length > 0
            ? `${plural(attention.length, "thing")} to look at`
            : "Everything looks tidy"
        }
        description={
          attention.length > 0
            ? attention
                .map((item) => `${item.count.toLocaleString()} ${item.label}`)
                .join(" · ")
            : "No duplicates, nothing overdue, every contact reachable."
        }
        actions={
          attention.length > 0 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => openTool("health")}
            >
              Review
            </Button>
          ) : null
        }
      />
      {records.isPartial ? (
        <p className="text-xs text-muted-foreground">
          Counts beyond the first 1,000 records of a list are not included.
        </p>
      ) : null}
    </div>
  );
};
