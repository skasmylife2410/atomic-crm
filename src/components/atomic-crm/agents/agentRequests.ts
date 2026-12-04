import type { AgentRequest, AgentRequestStatus } from "../types";

const HOUR = 60 * 60 * 1000;
/** The worker runs hourly; past this with nothing finished, it is not running. */
export const WORKER_STALE_AFTER_MS = 25 * HOUR;

export const STATUS_WORDS: Record<AgentRequestStatus, string> = {
  queued: "Waiting",
  running: "Working on it",
  done: "Done",
  failed: "Could not do it",
};

export const STATUS_STATE: Record<
  AgentRequestStatus,
  "idle" | "warning" | "good" | "bad"
> = {
  queued: "idle",
  running: "warning",
  done: "good",
  failed: "bad",
};

export interface WorkerHealth {
  queued: number;
  running: number;
  lastFinishedAt: string | null;
  /** Nothing finished within a day: the worker is off, or stuck. */
  isStale: boolean;
}

export const workerHealth = (
  requests: Pick<AgentRequest, "status" | "finished_at">[],
  now = Date.now(),
): WorkerHealth => {
  const finished = requests
    .map((r) => r.finished_at)
    .filter((d): d is string => Boolean(d))
    .sort()
    .reverse();
  const lastFinishedAt = finished[0] ?? null;
  return {
    queued: requests.filter((r) => r.status === "queued").length,
    running: requests.filter((r) => r.status === "running").length,
    lastFinishedAt,
    isStale:
      !lastFinishedAt ||
      now - new Date(lastFinishedAt).getTime() > WORKER_STALE_AFTER_MS,
  };
};
