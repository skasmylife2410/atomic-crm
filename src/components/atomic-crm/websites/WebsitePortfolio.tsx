import { Globe, Plus, Presentation } from "lucide-react";
import {
  useCreatePath,
  useGetMany,
  useListContext,
  useStore,
  type Identifier,
} from "ra-core";
import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { demoLabel } from "../send/sendBoard";
import { SendSheet, type SendTarget } from "../send/SendSheet";
import type { Company, Website } from "../types";
import { WebsiteCard } from "./WebsiteCard";
import {
  countBusinesses,
  countWebsitesByStatus,
  filterWebsites,
  groupWebsites,
  type WebsiteGroup,
  type WebsiteGroupBy,
  type WebsiteStatusFilter,
} from "./websitePortfolio";
import { WebsiteShowcase } from "./WebsiteShowcase";
import { WebsiteEditSheet } from "./WebsiteSheets";
import { useWebsiteTab } from "./useWebsiteTab";
import { WebsiteTabs } from "./WebsiteTabs";
import { WebsiteToolbar } from "./WebsiteToolbar";
import { useShortLinks } from "./useShortLinks";

const GRID =
  "grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

const sitesLabel = (count: number) =>
  `${count} ${count === 1 ? "site" : "sites"}`;

type Presenting = { websites: Website[]; index: number };

export type PortfolioHeaderTools = {
  summary: string;
  // Presents every site the current search and status show, in group order.
  presentAll?: () => void;
};

/**
 * The portfolio, one section at a time: the demos built for businesses, ready
 * to send, or your own sites. Grouped by business, searchable, filterable by
 * status, and presentable full screen.
 */
export const WebsitePortfolio = ({
  isMobile,
  onCreate,
  header,
}: {
  isMobile: boolean;
  onCreate: () => void;
  header: (tools: PortfolioHeaderTools) => ReactNode;
}) => {
  const { data, isPending, error } = useListContext<Website>();
  useShortLinks(data);
  const [tab] = useWebsiteTab();
  const websites = useMemo(
    () =>
      (data ?? []).filter((website) =>
        tab === "mine" ? website.kind === "own" : website.kind !== "own",
      ),
    [data, tab],
  );
  const [sending, setSending] = useState<SendTarget | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useStore<WebsiteStatusFilter>(
    "websites.portfolio.status",
    "active",
  );
  const [groupBy, setGroupBy] = useStore<WebsiteGroupBy>(
    "websites.portfolio.groupBy",
    "business",
  );
  const [presenting, setPresenting] = useState<Presenting | null>(null);
  const [editingId, setEditingId] = useState<Identifier | null>(null);
  const navigate = useNavigate();
  const createPath = useCreatePath();

  const companyIds = useMemo(
    () => [
      ...new Set(
        websites.flatMap((website) =>
          website.company_id != null ? [website.company_id] : [],
        ),
      ),
    ],
    [websites],
  );
  const { data: companies } = useGetMany<Company>(
    "companies",
    { ids: companyIds },
    { enabled: companyIds.length > 0 },
  );
  const companyNames = useMemo(
    () =>
      new Map<Identifier, string>(
        (companies ?? []).map((company) => [company.id, company.name]),
      ),
    [companies],
  );

  const counts = countWebsitesByStatus(websites);
  const visible = filterWebsites(websites, { query, status }, companyNames);
  const groups = groupWebsites(visible, groupBy, companyNames);
  const presentable = groups.flatMap((group) => group.websites);
  const businesses = countBusinesses(websites);
  const summary = isPending
    ? ""
    : [
        sitesLabel(websites.length),
        businesses > 0
          ? `${businesses} ${businesses === 1 ? "business" : "businesses"}`
          : null,
        counts.live > 0 ? `${counts.live} live` : null,
      ]
        .filter(Boolean)
        .join(" · ");
  const headerNode = (
    <>
      {header({
        summary,
        presentAll:
          presentable.length > 0
            ? () => setPresenting({ websites: presentable, index: 0 })
            : undefined,
      })}
      <WebsiteTabs active={tab} />
    </>
  );

  const edit = (website: Website) =>
    isMobile
      ? setEditingId(website.id)
      : navigate(
          createPath({ resource: "websites", id: website.id, type: "edit" }),
        );

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        {headerNode}
        <PortfolioSkeleton />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col gap-6">
        {headerNode}
        <EmptyState title="Could not load your websites">
          Check your connection, then reload the page.
        </EmptyState>
      </div>
    );
  }
  if (websites.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {headerNode}
        <EmptyState
          title={tab === "mine" ? "None of your own sites yet" : "No demos yet"}
          action={
            <Button onClick={onCreate}>
              <Plus />
              Add a website
            </Button>
          }
        >
          {tab === "mine"
            ? "Your own sites, like the agency site, show up here."
            : "Every demo you build for a business shows up here, ready to send and present."}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {headerNode}
      <WebsiteToolbar
        query={query}
        onQueryChange={setQuery}
        status={status}
        onStatusChange={setStatus}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        counts={counts}
        isMobile={isMobile}
      />

      {groups.length === 0 ? (
        <EmptyState
          title={query ? `No sites match “${query}”` : "No sites here"}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("active");
              }}
            >
              Show all active sites
            </Button>
          }
        >
          Try another word, or another status.
        </EmptyState>
      ) : (
        groups.map((group) => (
          <WebsiteGroupSection
            key={group.key}
            group={group}
            showHeading={groupBy !== "none"}
            onPresent={() =>
              setPresenting({ websites: group.websites, index: 0 })
            }
          >
            {group.websites.map((website, index) => (
              <WebsiteCard
                key={website.id}
                website={website}
                title={
                  groupBy === "business" && website.company_id != null
                    ? demoLabel(
                        website.name,
                        companyNames.get(website.company_id) ?? "",
                      )
                    : undefined
                }
                business={
                  groupBy === "business" || website.company_id == null
                    ? undefined
                    : companyNames.get(website.company_id)
                }
                onEdit={() => edit(website)}
                onPresent={() =>
                  setPresenting({ websites: group.websites, index })
                }
                onSend={
                  website.kind !== "own" && website.company_id != null
                    ? () =>
                        setSending({
                          companyId: website.company_id ?? undefined,
                          websiteId: website.id,
                        })
                    : undefined
                }
              />
            ))}
          </WebsiteGroupSection>
        ))
      )}

      {presenting ? (
        <WebsiteShowcase
          websites={presenting.websites}
          startIndex={presenting.index}
          companyNames={companyNames}
          onClose={() => setPresenting(null)}
        />
      ) : null}
      <SendSheet target={sending} onClose={() => setSending(null)} />
      {editingId != null ? (
        <WebsiteEditSheet
          id={editingId}
          open
          onOpenChange={(open) => !open && setEditingId(null)}
        />
      ) : null}
    </div>
  );
};

const WebsiteGroupSection = ({
  group,
  showHeading,
  onPresent,
  children,
}: {
  group: WebsiteGroup;
  showHeading: boolean;
  onPresent: () => void;
  children: ReactNode;
}) => {
  const createPath = useCreatePath();
  const headingId = `websites-group-${group.key}`;
  return (
    <section
      aria-labelledby={showHeading ? headingId : undefined}
      className="flex flex-col gap-3"
    >
      {showHeading ? (
        <div className="flex min-h-9 items-center gap-x-3 gap-y-1 border-b pb-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 id={headingId} className="truncate text-base font-semibold">
              {group.label}
            </h2>
            <span className="text-sm text-muted-foreground tabular-nums">
              {sitesLabel(group.websites.length)}
            </span>
            {group.companyId != null ? (
              <Link
                to={createPath({
                  resource: "companies",
                  id: group.companyId,
                  type: "show",
                })}
                className="text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                View business
              </Link>
            ) : null}
          </div>
          {group.websites.length > 1 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onPresent}
              aria-label={`Present ${group.label}, ${sitesLabel(group.websites.length)}`}
            >
              <Presentation />
              Present
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className={GRID}>{children}</div>
    </section>
  );
};

const EmptyState = ({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
    <Globe className="size-8 text-muted-foreground" aria-hidden="true" />
    <h2 className="text-base font-semibold">{title}</h2>
    <p className="max-w-sm text-sm text-muted-foreground">{children}</p>
    {action}
  </div>
);

const PortfolioSkeleton = () => (
  <div className="flex flex-col gap-6" aria-busy="true">
    <Skeleton className="h-9 w-full max-w-md" />
    <div className={cn(GRID)}>
      {[0, 1, 2, 3].map((key) => (
        <Skeleton key={key} className="h-[34rem] rounded-xl max-sm:h-48" />
      ))}
    </div>
  </div>
);
