import { useGetList } from "ra-core";
import { useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { MobileBackButton } from "../misc/MobileBackButton";
import { formatRelativeDate } from "../misc/RelativeDate";
import { StateDot } from "../settings/tools/ToolLayout";
import type { AgentRequest } from "../types";
import { AGENTS, agentById, type AgentProfile } from "./agentRoster";
import { STATUS_STATE, STATUS_WORDS, workerHealth } from "./agentRequests";
import { AskAgentSheet } from "./AskAgentSheet";

const TITLE = "Agents";

/** The team: who does what, one tap to hand them work, and what they are doing now. */
export const AgentsPage = () => {
  const isMobile = useIsMobile();
  const [asking, setAsking] = useState<AgentProfile | null>(null);
  const { data: requests = [], isPending } = useGetList<AgentRequest>(
    "agent_requests",
    {
      pagination: { page: 1, perPage: 50 },
      sort: { field: "created_at", order: "DESC" },
    },
  );
  const health = workerHealth(requests);

  const body = (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="roster" className="flex flex-col gap-3">
        <h2 id="roster" className="text-sm font-semibold">
          The team
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {AGENTS.map((agent) => (
            <li
              key={agent.id}
              className="flex flex-col gap-2 rounded-xl border bg-card p-4"
            >
              <div className="flex items-center gap-2">
                <agent.Icon className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-medium">{agent.name}</h3>
              </div>
              <p className="flex-1 text-sm text-muted-foreground">
                {agent.does}
              </p>
              <Button
                variant="outline"
                className="h-11"
                onClick={() => setAsking(agent)}
              >
                Ask {agent.name}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="doing" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <h2 id="doing" className="text-sm font-semibold">
            What they are doing
          </h2>
          <WorkerLine health={health} isMobile={isMobile} />
        </div>
        {isPending ? null : requests.length === 0 ? (
          <p className="rounded-xl border px-4 py-6 text-center text-sm text-muted-foreground">
            Nothing yet. Ask one of them above.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border">
            {requests.map((request) => (
              <RequestRow key={request.id} request={request} />
            ))}
          </ul>
        )}
      </section>

      <AskAgentSheet agent={asking} onClose={() => setAsking(null)} />
    </div>
  );

  if (isMobile) {
    return (
      <>
        <MobileHeader>
          <MobileBackButton to="/more" />
          <div className="flex min-w-0 flex-1">
            <h1 className="text-xl font-semibold">{TITLE}</h1>
          </div>
        </MobileHeader>
        <MobileContent>{body}</MobileContent>
      </>
    );
  }

  return (
    <div className="mx-auto my-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>{TITLE}</CardTitle>
        </CardHeader>
        <CardContent>{body}</CardContent>
      </Card>
    </div>
  );
};

AgentsPage.path = "/agents";

const WorkerLine = ({
  health,
  isMobile,
}: {
  health: ReturnType<typeof workerHealth>;
  isMobile: boolean;
}) => {
  const words = health.lastFinishedAt
    ? `Worker last finished ${formatRelativeDate(health.lastFinishedAt)}`
    : "Worker not running yet";
  return (
    <Link
      to={isMobile ? "/settings" : "/settings/integrations"}
      className="inline-flex items-center gap-1.5 self-start text-xs text-muted-foreground underline-offset-4 hover:underline sm:shrink-0"
    >
      <StateDot state={health.isStale ? "idle" : "good"} />
      {words}
    </Link>
  );
};

const RequestRow = ({ request }: { request: AgentRequest }) => {
  const [expanded, setExpanded] = useState(false);
  const agent = agentById(request.agent);
  const when =
    request.status === "done" || request.status === "failed"
      ? request.finished_at
      : request.status === "running"
        ? request.started_at
        : request.created_at;
  return (
    <li className="flex gap-3 px-4 py-3">
      <span className="mt-1.5">
        <StateDot state={STATUS_STATE[request.status]} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="truncate text-sm font-medium">
            {agent?.name ?? request.agent}
            <span className="font-normal text-muted-foreground">
              {" · "}
              {STATUS_WORDS[request.status]}
            </span>
          </span>
          {when ? (
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatRelativeDate(when)}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-sm">{request.request}</p>
        {request.result ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className={cn(
              "mt-1 text-left text-sm text-muted-foreground",
              expanded ? "whitespace-pre-wrap" : "line-clamp-2",
            )}
          >
            {request.result}
          </button>
        ) : null}
      </div>
    </li>
  );
};
