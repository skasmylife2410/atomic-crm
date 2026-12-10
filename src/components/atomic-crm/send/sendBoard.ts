import type { Identifier } from "ra-core";

import type { Payment } from "../billing/types";
import type { Company, Deal, Interaction, Website } from "../types";
import { previewSlug } from "../websites/previewLinks";
import { websiteStatus, websiteStatusRank } from "../websites/websiteStatuses";

export type Stage = { value: string; label: string };

/** The stage a business moves to once its demo or plans went out: "Demo sent" here, "Proposal sent" in the stock pipeline. */
export const sentStageOf = (stages: Stage[]): string | undefined =>
  stages.find((stage) => /(^|-)sent$/.test(stage.value))?.value;

/** Won, and every stage listed after it: the ways a deal ends. Nothing is waiting on those. */
export const closedStagesOf = (
  stages: Stage[],
  wonStages: string[],
): Set<string> => {
  const firstWon = stages.findIndex((stage) => wonStages.includes(stage.value));
  return new Set(
    firstWon === -1
      ? wonStages
      : stages.slice(firstWon).map((stage) => stage.value),
  );
};

/** Where a business stands in "send the website, get paid". */
export type SendStatus = "ready" | "waiting" | "paid" | "other";

export type SendBusiness = {
  company: Company;
  /** Its open pipeline card, when it has one. */
  deal?: Deal;
  /** The demos that can be sent with the plans over them, best first. */
  demos: Website[];
  /** When a demo or the plans last went out. */
  sentAt?: string;
  /** When its latest payment arrived. */
  paidAt?: string;
  status: SendStatus;
};

export type SendBoard = {
  /** A demo is built and nothing has been sent: newest demo first. */
  ready: SendBusiness[];
  /** Sent and not paid: the longest wait first. */
  waiting: SendBusiness[];
  /** Paid: the latest payment first. */
  paid: SendBusiness[];
  /** Everyone else, in the order the businesses came in. */
  others: SendBusiness[];
  byCompany: Map<Identifier, SendBusiness>;
};

type BoardInput = {
  companies: Company[];
  dealByCompany: ReadonlyMap<Identifier, Deal>;
  websites: Website[];
  payments: Pick<Payment, "deal_id" | "status" | "paid_at" | "created_at">[];
  /** Texts and emails logged as sent. */
  sent: Pick<Interaction, "company_id" | "date">[];
  stages: Stage[];
  wonStages: string[];
};

const time = (iso?: string | null) => (iso ? new Date(iso).getTime() : 0);

const latest = (a: string | undefined, b: string) =>
  a && time(a) >= time(b) ? a : b;

/** A business's sendable demos: Killer Design samples that are not archived, live ones first, then the newest. */
const demosByCompany = (websites: Website[]) => {
  const demos = new Map<Identifier, Website[]>();
  for (const website of websites) {
    if (
      website.kind === "own" ||
      website.company_id == null ||
      websiteStatus(website) === "archived" ||
      !previewSlug(website.url)
    )
      continue;
    demos.set(website.company_id, [
      ...(demos.get(website.company_id) ?? []),
      website,
    ]);
  }
  for (const [companyId, sites] of demos) {
    demos.set(
      companyId,
      [...sites].sort(
        (a, b) =>
          websiteStatusRank(websiteStatus(a)) -
            websiteStatusRank(websiteStatus(b)) ||
          time(b.created_at) - time(a.created_at),
      ),
    );
  }
  return demos;
};

export const buildSendBoard = ({
  companies,
  dealByCompany,
  websites,
  payments,
  sent,
  stages,
  wonStages,
}: BoardInput): SendBoard => {
  const sentStage = sentStageOf(stages);
  const closed = closedStagesOf(stages, wonStages);
  const demos = demosByCompany(websites);

  const paidAtByDeal = new Map<Identifier, string>();
  for (const payment of payments) {
    if (payment.status !== "paid" || payment.deal_id == null) continue;
    const at = payment.paid_at ?? payment.created_at;
    paidAtByDeal.set(
      payment.deal_id,
      latest(paidAtByDeal.get(payment.deal_id), at),
    );
  }
  const sentAtByCompany = new Map<Identifier, string>();
  for (const touch of sent) {
    sentAtByCompany.set(
      touch.company_id,
      latest(sentAtByCompany.get(touch.company_id), touch.date),
    );
  }

  const businesses = companies.map<SendBusiness>((company) => {
    const deal = dealByCompany.get(company.id);
    const paidAt = deal ? paidAtByDeal.get(deal.id) : undefined;
    const ownDemos = demos.get(company.id) ?? [];
    const isSent = deal != null && deal.stage === sentStage;
    const status: SendStatus = paidAt
      ? "paid"
      : isSent
        ? "waiting"
        : ownDemos.length > 0 && !(deal && closed.has(deal.stage))
          ? "ready"
          : "other";
    return {
      company,
      deal,
      demos: ownDemos,
      sentAt:
        sentAtByCompany.get(company.id) ??
        (isSent ? deal.updated_at : undefined),
      paidAt,
      status,
    };
  });

  const of = (status: SendStatus) =>
    businesses.filter((business) => business.status === status);
  return {
    ready: of("ready").sort(
      (a, b) => time(b.demos[0]?.created_at) - time(a.demos[0]?.created_at),
    ),
    waiting: of("waiting").sort((a, b) => time(a.sentAt) - time(b.sentAt)),
    paid: of("paid").sort((a, b) => time(b.paidAt) - time(a.paidAt)),
    others: of("other"),
    byCompany: new Map(
      businesses.map((business) => [business.company.id, business]),
    ),
  };
};

const DAY = 24 * 60 * 60 * 1000;

/** "today", "yesterday", "3 days ago", then the date. */
export const agoLabel = (iso: string, now: Date = new Date()): string => {
  const then = new Date(iso);
  const startOf = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(then)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const NAME_SEPARATOR = /\s[–—-]\s/;

/**
 * A demo's name without its business in front: under Dorthy's Spa,
 * "Dorthy's Spa – rose spa" reads "Rose spa".
 */
export const demoLabel = (siteName: string, businessName: string): string => {
  const cut = NAME_SEPARATOR.exec(siteName);
  if (!cut) return siteName;
  const head = siteName.slice(0, cut.index).trim().toLowerCase();
  const tail = siteName.slice(cut.index + cut[0].length).trim();
  if (!head || !tail || !businessName.toLowerCase().startsWith(head))
    return siteName;
  return tail.charAt(0).toUpperCase() + tail.slice(1);
};

/** What is ready to send to a business: its newest demo, and how many more there are. */
export const demoSummary = (business: SendBusiness): string => {
  const [first, ...more] = business.demos;
  if (!first) return "";
  const label = demoLabel(first.name, business.company.name);
  return more.length > 0 ? `${label} + ${more.length} more` : label;
};

/** The one line under a business in a queue whose heading already says where it stands. */
export const queueDetail = (business: SendBusiness): string => {
  if (business.status === "ready") return demoSummary(business);
  if (business.status === "waiting")
    return business.sentAt ? `Sent ${agoLabel(business.sentAt)}` : "Sent";
  if (business.status === "paid" && business.paidAt)
    return `Paid ${agoLabel(business.paidAt)}`;
  return business.company.city ?? "";
};
