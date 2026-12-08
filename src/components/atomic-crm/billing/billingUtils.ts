import type { Identifier } from "ra-core";

import type { BillingPlan, Payment } from "./types";

export const formatCents = (cents: number, currency = "usd") =>
  (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });

/** A plan's amounts in its own currency, as shown in the CRM: "$39" or "COP 79,000". */
export const planCents = (plan: BillingPlan, cents: number) =>
  formatCents(cents, plan.currency ?? "usd");

/** An amount the way a customer reads it: pesos are written the Colombian way, "$79.000". */
export const customerMoney = (cents: number, currency = "usd") =>
  currency.toLowerCase() === "cop"
    ? `$${(cents / 100).toLocaleString("es-CO", { maximumFractionDigits: 0 })}`
    : formatCents(cents, currency);

/** What the customer pays, in the words used in the text message. */
export const planSummary = (plan: BillingPlan) => {
  if (plan.yearly_cents)
    return `${planCents(plan, plan.yearly_cents)} for the year`;
  const monthly = `${planCents(plan, plan.monthly_cents)}/mo`;
  return plan.setup_cents > 0
    ? `${planCents(plan, plan.setup_cents)} today + ${monthly}`
    : `${monthly}, nothing down`;
};

/** The same summary in Spanish, for customers in Colombia. */
export const planSummaryEs = (plan: BillingPlan) => {
  const money = (cents: number) => customerMoney(cents, plan.currency);
  if (plan.yearly_cents) return `${money(plan.yearly_cents)} por el año`;
  const monthly = `${money(plan.monthly_cents)} al mes`;
  return plan.setup_cents > 0
    ? `${money(plan.setup_cents)} hoy + ${monthly}`
    : `${monthly}, sin costo de instalación`;
};

export type PriceListId = "main" | "lite" | "co";

/** The price lists, in the order of the switch above the plans. Messages for "co" go out in Spanish. */
export const PRICE_LISTS: {
  id: PriceListId;
  label: string;
  lang: "en" | "es";
}[] = [
  { id: "main", label: "Main", lang: "en" },
  { id: "lite", label: "Lite", lang: "en" },
  { id: "co", label: "Colombia", lang: "es" },
];

export const priceListOf = (plan: BillingPlan): PriceListId => {
  const found = PRICE_LISTS.find((list) => list.id === plan.price_list);
  return found ? found.id : "main";
};

const listLang = (list: PriceListId) =>
  PRICE_LISTS.find((l) => l.id === list)?.lang ?? "en";

export type PlanMode = "12" | "m2m" | "year";

/** The ways to pay, in the order of the switch above the plan tiles. */
export const PLAN_MODES: { id: PlanMode; label: string }[] = [
  { id: "12", label: "$0 setup" },
  { id: "m2m", label: "Month to month" },
  { id: "year", label: "Yearly" },
];

export type PlanGroup = {
  key: string;
  name: string;
  modes: Partial<Record<PlanMode, BillingPlan>>;
};

const isPlanMode = (value: string): value is PlanMode =>
  PLAN_MODES.some((mode) => mode.id === value);

const planKey = (plan: BillingPlan): { key: string; mode: PlanMode } => {
  const cut = plan.id.lastIndexOf("-");
  const suffix = plan.id.slice(cut + 1);
  return cut > 0 && isPlanMode(suffix)
    ? { key: plan.id.slice(0, cut), mode: suffix }
    : { key: plan.id, mode: "12" };
};

/** Rows like starter-12, starter-m2m and starter-year become one Starter tile with three ways to pay. */
export const groupPlans = (plans: BillingPlan[]): PlanGroup[] =>
  plans.reduce<PlanGroup[]>((groups, plan) => {
    const { key, mode } = planKey(plan);
    const found = groups.find((group) => group.key === key);
    if (!found)
      return [
        ...groups,
        { key, name: plan.label.split(" · ")[0], modes: { [mode]: plan } },
      ];
    return groups.map((group) =>
      group === found
        ? { ...group, modes: { ...group.modes, [mode]: plan } }
        : group,
    );
  }, []);

/** The big price on a plan tile. */
export const tilePrice = (plan: BillingPlan) =>
  plan.yearly_cents
    ? `${planCents(plan, plan.yearly_cents)}/yr`
    : `${planCents(plan, plan.monthly_cents)}/mo`;

/** The terms under a tile's tagline, split so the part worth noticing can be highlighted. */
export const tileTerms = (group: PlanGroup, mode: PlanMode) => {
  const plan = group.modes[mode];
  if (!plan) return { before: "", mark: "", after: "" };
  if (plan.yearly_cents) {
    const monthly =
      group.modes["12"]?.monthly_cents || group.modes.m2m?.monthly_cents;
    const free = monthly ? 12 - plan.yearly_cents / monthly : 0;
    return Number.isInteger(free) && free > 0
      ? {
          before: "Paid yearly · ",
          mark: `${free} month${free === 1 ? "" : "s"} free`,
          after: "",
        }
      : { before: "", mark: "Paid yearly", after: "" };
  }
  if (plan.setup_cents > 0)
    return {
      before: "+ ",
      mark: planCents(plan, plan.setup_cents),
      after: " one-time setup",
    };
  return plan.id.endsWith("-12")
    ? { before: "", mark: "$0 setup", after: " · 12-month plan" }
    : { before: "", mark: "No setup fee", after: "" };
};

/** Deals are named "Website – <business>"; the customer only ever sees the business. */
export const businessName = (dealName?: string | null) =>
  dealName?.replace(/^Website – /, "").trim() ?? "";

const messageSubject = (dealName?: string | null) => {
  const business = businessName(dealName);
  return business ? `${business} website` : "Your website";
};

const messageSubjectEs = (dealName?: string | null) => {
  const business = businessName(dealName);
  return business ? `Página web de ${business}` : "Su página web";
};

/** The text sent to the customer; names their business when the link is tied to a deal. Colombia gets it in Spanish. */
export const paymentMessage = (
  plan: BillingPlan,
  link: string,
  dealName?: string | null,
) => {
  if (listLang(priceListOf(plan)) === "es") {
    const name = plan.label.split(" · ")[0];
    return `${messageSubjectEs(dealName)} – plan ${name} (${planSummaryEs(plan)}). Pague seguro aquí: ${link}`;
  }
  return `${messageSubject(dealName)} – ${plan.label} (${planSummary(plan)}). Pay securely here: ${link}`;
};

/** The page on the Killer Design site where a customer sees every plan, picks one and signs by paying. */
export const OFFER_PAGE_URL = "https://design.coversmart.io/offer";

/**
 * The offer page for a deal: `d` marks that deal won when they pay, `b` puts their business
 * name on the page, and `l` picks the price list (left out for the main one).
 */
export const offerLinkFor = (
  dealId?: Identifier | null,
  dealName?: string | null,
  list: PriceListId = "main",
) => {
  const url = new URL(OFFER_PAGE_URL);
  if (dealId != null && dealId !== "")
    url.searchParams.set("d", String(dealId));
  const business = businessName(dealName);
  if (business) url.searchParams.set("b", business);
  if (list !== "main") url.searchParams.set("l", list);
  return url.toString();
};

/** The text sent with the offer page, in Spanish for Colombia. */
export const offerMessage = (
  link: string,
  dealName?: string | null,
  list: PriceListId = "main",
) =>
  listLang(list) === "es"
    ? `${messageSubjectEs(dealName)}: sus planes están listos. Escoja el que quiera aquí; al pagar, firma el contrato: ${link}`
    : `${messageSubject(dealName)} – your plans are ready. Pick the one you want here; paying signs the agreement: ${link}`;

/** Stripe ties the checkout back to the deal through client_reference_id. */
export const paymentLinkFor = (
  plan: BillingPlan,
  dealId?: Identifier | null,
) => {
  if (!plan.payment_link_url) return null;
  if (dealId == null || dealId === "") return plan.payment_link_url;
  const url = new URL(plan.payment_link_url);
  url.searchParams.set("client_reference_id", `deal-${dealId}`);
  return url.toString();
};

// Subscription checkouts are stored with a $0 amount (the money arrives on the invoice), so they are left out.
export const PAYMENT_QUERY = {
  pagination: { page: 1, perPage: 200 },
  sort: { field: "paid_at", order: "DESC" as const },
  filter: { "amount_cents@gt": 0 },
};

/** Cents received in one currency this calendar month and in total; failed and refunded payments do not count. */
export const paidTotals = (
  payments: Payment[],
  now: Date = new Date(),
  currency = "usd",
) => {
  const paid = payments.filter(
    (p) => p.status === "paid" && p.currency.toLowerCase() === currency,
  );
  const isThisMonth = (p: Payment) => {
    const d = new Date(p.paid_at ?? p.created_at);
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  };
  const sum = (list: Payment[]) => list.reduce((t, p) => t + p.amount_cents, 0);
  return { thisMonth: sum(paid.filter(isThisMonth)), allTime: sum(paid) };
};
