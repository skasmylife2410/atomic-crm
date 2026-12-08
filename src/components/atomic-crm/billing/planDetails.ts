type PlanDetails = { tagline: string; items: string[]; popular?: boolean };

// The second tier: one ready-made plan, "Lite", sold in US dollars (lite-*) and,
// cheaper, in Colombian pesos (co-*: 12 months or yearly only).
const LITE: PlanDetails = {
  tagline: "Be found online.",
  items: [
    "1-page site from our ready-made designs",
    "Mobile-friendly, with tap-to-call, WhatsApp, map and hours",
    "Site in English or Spanish",
    "1 change every 3 months",
  ],
};

/**
 * What each plan includes, as written on the Killer Design site's plans section,
 * keyed by the plan's id prefix ("starter" for starter-12, starter-m2m and starter-year).
 * A plan without an entry still gets a tile, just without the tagline and the list.
 */
export const PLAN_DETAILS: Record<string, PlanDetails> = {
  lite: LITE,
  co: LITE,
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
