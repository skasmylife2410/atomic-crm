import type { BillingPlan } from "../../../billing/types";

type PlanSeed = {
  key: string;
  name: string;
  /** Monthly price in dollars. */
  monthly: number;
  /** One-time setup in dollars, charged on month to month only. */
  setup: number;
  /** Monthly price in Colombian pesos. */
  monthlyCop: number;
};

const SEEDS: PlanSeed[] = [
  {
    key: "starter",
    name: "Starter",
    monthly: 39,
    setup: 99,
    monthlyCop: 79000,
  },
  {
    key: "professional",
    name: "Professional",
    monthly: 79,
    setup: 199,
    monthlyCop: 159000,
  },
  {
    key: "premium",
    name: "Premium",
    monthly: 149,
    setup: 399,
    monthlyCop: 299000,
  },
];

// The yearly price is ten months: two months free.
const YEARLY_MONTHS = 10;

const demoLink = (id: string) => `https://buy.stripe.com/test_demo_${id}`;

/**
 * The plans sold today, in both price lists: dollars with three ways to pay,
 * Colombian pesos with two (no month to month). The payment links are fake.
 */
export const generateBillingPlans = (): BillingPlan[] =>
  SEEDS.flatMap((seed, index) => {
    const plan = (
      id: string,
      label: string,
      sort: number,
      amounts: Pick<
        BillingPlan,
        "setup_cents" | "monthly_cents" | "yearly_cents"
      >,
      list: "main" | "co",
    ): BillingPlan => ({
      id,
      label: `${seed.name} · ${label}`,
      ...amounts,
      payment_link_url: demoLink(id),
      sort,
      active: true,
      currency: list === "co" ? "cop" : "usd",
      price_list: list,
    });
    const monthly = seed.monthly * 100;
    const monthlyCop = seed.monthlyCop * 100;
    const base = (index + 1) * 10;
    return [
      plan(
        `${seed.key}-12`,
        "12 months",
        base + 1,
        { setup_cents: 0, monthly_cents: monthly, yearly_cents: null },
        "main",
      ),
      plan(
        `${seed.key}-m2m`,
        "month to month",
        base + 2,
        {
          setup_cents: seed.setup * 100,
          monthly_cents: monthly,
          yearly_cents: null,
        },
        "main",
      ),
      plan(
        `${seed.key}-year`,
        "yearly",
        base + 3,
        {
          setup_cents: 0,
          monthly_cents: 0,
          yearly_cents: monthly * YEARLY_MONTHS,
        },
        "main",
      ),
      plan(
        `co-${seed.key}-12`,
        "12 months",
        base + 41,
        { setup_cents: 0, monthly_cents: monthlyCop, yearly_cents: null },
        "co",
      ),
      plan(
        `co-${seed.key}-year`,
        "yearly",
        base + 42,
        {
          setup_cents: 0,
          monthly_cents: 0,
          yearly_cents: monthlyCop * YEARLY_MONTHS,
        },
        "co",
      ),
    ];
  });
