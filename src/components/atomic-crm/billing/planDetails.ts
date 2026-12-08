type PlanDetails = { tagline: string; items: string[]; popular?: boolean };

/**
 * What each plan includes, as written on the Killer Design site's plans section,
 * keyed by the plan's id prefix ("starter" for starter-12, starter-m2m and starter-year).
 * A plan without an entry still gets a tile, just without the tagline and the list.
 */
const US_PLANS: Record<string, PlanDetails> = {
  starter: {
    tagline: "Get your business online.",
    items: [
      "1-page website",
      "Mobile-friendly, with tap-to-call, map and hours",
      "Google Business Profile setup",
      "1 change a month",
    ],
  },
  professional: {
    tagline: "Get chosen over the shop next door.",
    popular: true,
    items: [
      "Everything in Starter, up to 5 sections",
      "Scroll animations like our samples",
      "Short video at the top",
      "Review QR card for your counter",
      "Booking button",
      "2 changes a month",
    ],
  },
  premium: {
    tagline: "Get booked.",
    items: [
      "Everything in Professional",
      "Online booking or ordering",
      "30-second promo video for site & social",
      "Photo shoot every 3 months (10 edited photos)",
      "Same-week changes",
    ],
  },
};

// Colombia sells the same plans, cheaper and in pesos, under ids like co-starter-12.
export const PLAN_DETAILS: Record<string, PlanDetails> = {
  ...US_PLANS,
  ...Object.fromEntries(
    Object.entries(US_PLANS).map(([key, details]) => [`co-${key}`, details]),
  ),
};
