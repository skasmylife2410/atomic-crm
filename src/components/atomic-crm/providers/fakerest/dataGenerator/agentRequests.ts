import type { AgentRequest } from "../../../types";
import type { Db } from "./types";

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

/** A handful of past and pending jobs so the Agents page shows what the queue looks like. */
export const generateAgentRequests = (db: Db): AgentRequest[] => {
  const [first, second] = db.companies;
  return [
    {
      id: 1,
      created_at: hoursAgo(30),
      agent: "scout",
      request:
        "Find 20 bakeries and nail salons within 3 miles of 60638 with no website.",
      status: "done",
      result:
        "Added 18 businesses to Prospects, all marked No website. 6 are within a mile of each other on Archer Ave, a good walk list for Saturday.",
      sales_id: 0,
      started_at: hoursAgo(29.5),
      finished_at: hoursAgo(29),
    },
    {
      id: 2,
      created_at: hoursAgo(26),
      agent: "builder",
      request: `Build a sample site for ${first?.name ?? "the first business"}.`,
      status: "done",
      result: "Sample is live and saved under Websites with a short link.",
      sales_id: 0,
      company_id: first?.id,
      started_at: hoursAgo(25.5),
      finished_at: hoursAgo(25),
    },
    {
      id: 3,
      created_at: hoursAgo(3),
      agent: "closer",
      request: `Pitch kit for ${second?.name ?? "the second business"}, in Spanish too.`,
      status: "running",
      sales_id: 0,
      company_id: second?.id,
      started_at: hoursAgo(0.2),
    },
    {
      id: 4,
      created_at: hoursAgo(1),
      agent: "polish",
      request: "Review the new Agents page on the phone.",
      status: "queued",
      sales_id: 0,
    },
  ];
};
