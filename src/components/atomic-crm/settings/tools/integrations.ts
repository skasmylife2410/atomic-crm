import type { BillingPlan, Payment } from "../../billing/types";
import type { WorkerHealth } from "../../agents/agentRequests";
import type { DncLookupStatus } from "../../calling/dncLookup";
import type { ScrubSummary } from "../../calling/registryScrub";

export type IntegrationState = "good" | "warning" | "bad" | "idle";

export interface Integration {
  id: string;
  name: string;
  state: IntegrationState;
  /** One line: what works right now. */
  status: string;
  /** What to do to get it working or working better; empty when nothing is needed. */
  connect: string[];
}

export interface IntegrationFacts {
  inboundEmail?: string;
  supabaseUrl?: string;
  isDemo: boolean;
  plans: Pick<BillingPlan, "payment_link_url" | "active">[];
  payments: Pick<Payment, "id">[];
  scrub: ScrubSummary;
  dnc: DncLookupStatus | null;
  dncError: boolean;
  worker: WorkerHealth;
}

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

const whenChecked = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

/** The state of every channel the CRM uses, in plain words, with the steps to connect what is not. */
export const integrationsFrom = (facts: IntegrationFacts): Integration[] => {
  const linkedPlans = facts.plans.filter(
    (p) => p.active && p.payment_link_url,
  ).length;
  const dncConfigured = facts.dnc?.configured ?? false;
  const dncScheduled = facts.dnc?.scheduled ?? false;
  return [
    {
      id: "calls",
      name: "Calls",
      state: "good",
      status:
        "Tap Call anywhere and your phone dials. Each call asks how it went and lands on the business timeline.",
      connect: [],
    },
    {
      id: "texts",
      name: "Texts",
      state: "good",
      status:
        "Text opens your Messages app from your own number, one business at a time, with the message filled in. Each text is logged as sent.",
      connect: [
        "To send texts from the CRM itself, in bulk and with replies captured: a Twilio number registered for business texting (A2P 10DLC, one to three weeks), then connect it here.",
      ],
    },
    {
      id: "email",
      name: "Email",
      state: "good",
      status:
        "Email opens your mail app. A list or a pipeline stage goes out in BCC, 30 addresses per message.",
      connect: [],
    },
    {
      id: "inbound",
      name: "Email capture",
      state: facts.inboundEmail ? "good" : "idle",
      status: facts.inboundEmail
        ? `Forward or CC ${facts.inboundEmail} and the email lands on the contact as a note, attachments included.`
        : "Not connected. Emails you send are not saved in the CRM yet.",
      connect: facts.inboundEmail
        ? []
        : [
            "A Postmark account with an inbound address pointed at the postmark function.",
            "The function secrets: POSTMARK_WEBHOOK_USER, POSTMARK_WEBHOOK_PASSWORD and POSTMARK_WEBHOOK_AUTHORIZED_IPS.",
            "The inbound address in the app's config as VITE_INBOUND_EMAIL, then a new build.",
          ],
    },
    {
      id: "payments",
      name: "Payments",
      state: linkedPlans > 0 ? "good" : "warning",
      status:
        linkedPlans > 0
          ? `Stripe payment links on ${plural(linkedPlans, "plan")}. ${
              facts.payments.length > 0
                ? `${plural(facts.payments.length, "payment")} recorded by the Stripe webhook.`
                : "No payment has come through the webhook yet."
            }`
          : "No plan has a payment link yet, so Send a payment link has nothing to send.",
      connect:
        linkedPlans > 0
          ? []
          : [
              "In Stripe, create a payment link per plan and paste each into Billing.",
              "Point a Stripe webhook at the stripe_webhook function with STRIPE_WEBHOOK_SECRET set.",
            ],
    },
    {
      id: "dnc",
      name: "Do Not Call",
      state: facts.dncError
        ? "bad"
        : dncConfigured && dncScheduled
          ? "good"
          : facts.scrub.lastCheckedAt
            ? "warning"
            : "idle",
      status: facts.dncError
        ? "The automatic check could not be reached."
        : dncConfigured
          ? `Automatic check connected${dncScheduled ? ", runs nightly" : ", nightly job not turned on"}. ${
              facts.dnc?.pending
                ? `${plural(facts.dnc.pending, "number")} waiting.`
                : "Nothing waiting."
            }`
          : facts.scrub.lastCheckedAt
            ? `Checked by registry file on ${whenChecked(facts.scrub.lastCheckedAt)}: ${facts.scrub.listed} on the list, ${facts.scrub.unchecked} never checked. Repeat every 31 days.`
            : `${plural(facts.scrub.withNumber, "number")} and none checked against the registry yet.`,
      connect:
        dncConfigured && dncScheduled
          ? []
          : dncConfigured
            ? [
                "Turn on the nightly job: the SQL is in docs/automatic-do-not-call.md.",
              ]
            : [
                "Today: load the registry files in Settings → Do Not Call every 31 days.",
                "Automatic: a lookup-service token (DNC_API_TOKEN) and the nightly job; the Do Not Call tool lists the steps.",
              ],
    },
    {
      id: "agents",
      name: "Agents",
      state: facts.worker.isStale
        ? facts.worker.queued > 0
          ? "warning"
          : "idle"
        : "good",
      status: facts.worker.isStale
        ? facts.worker.queued > 0
          ? `${plural(facts.worker.queued, "request")} waiting and the worker has not run in a day.`
          : "Worker not running. Requests wait in the queue until it is turned on."
        : `Worker running; ${plural(facts.worker.queued, "request")} waiting, ${facts.worker.running} in progress.`,
      connect: facts.worker.isStale
        ? [
            "A scheduled Claude task that checks the queue every hour, runs the matching skill and writes the result back. Say the word and it is turned on; it costs usage each hour it runs.",
          ]
        : [],
    },
    {
      id: "assistant",
      name: "AI assistant",
      state: facts.supabaseUrl && !facts.isDemo ? "good" : "idle",
      status:
        facts.supabaseUrl && !facts.isDemo
          ? `Claude and other assistants can read and update the CRM through ${facts.supabaseUrl}/functions/v1/mcp, signed in as you.`
          : "The demo has no live database for an assistant to connect to.",
      connect: [],
    },
  ];
};
