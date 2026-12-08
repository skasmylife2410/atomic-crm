// Receives Stripe webhooks, records payments, and links them to CRM deals.
// Payment links are opened with ?client_reference_id=deal-<id>, which is how a checkout is tied to a deal.
import { createClient } from "jsr:@supabase/supabase-js@2";

import { signedNameFrom } from "./signedName.ts";

const WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";
const TOLERANCE_SECONDS = 300;

const db = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

async function verifySignature(payload: string, header: string | null) {
  if (!header || !WEBHOOK_SECRET) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => p.split("=") as [string, string]),
  );
  const signatures = header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3));
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > TOLERANCE_SECONDS)
    return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expected = hex(
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${timestamp}.${payload}`),
    ),
  );
  return signatures.some((s) => safeEqual(s, expected));
}

const dealIdFrom = (ref: unknown): number | null => {
  const match = typeof ref === "string" ? /^deal-(\d+)$/.exec(ref) : null;
  return match ? Number(match[1]) : null;
};

async function planForPaymentLink(
  paymentLinkId: unknown,
): Promise<string | null> {
  if (typeof paymentLinkId !== "string") return null;
  const { data } = await db
    .from("billing_plans")
    .select("id")
    .eq("stripe_payment_link_id", paymentLinkId)
    .maybeSingle();
  return data?.id ?? null;
}

async function dealForSubscription(subscriptionId: unknown) {
  if (typeof subscriptionId !== "string")
    return { deal_id: null, plan_id: null };
  const { data } = await db
    .from("payments")
    .select("deal_id, plan_id")
    .eq("stripe_subscription_id", subscriptionId)
    .not("deal_id", "is", null)
    .limit(1)
    .maybeSingle();
  return { deal_id: data?.deal_id ?? null, plan_id: data?.plan_id ?? null };
}

// The name typed at checkout is on the checkout event; the money arrives on the first invoice.
async function signedNameForSubscription(
  subscriptionId: unknown,
): Promise<string | null> {
  if (typeof subscriptionId !== "string") return null;
  const { data } = await db
    .from("payments")
    .select("signed_name")
    .eq("stripe_subscription_id", subscriptionId)
    .not("signed_name", "is", null)
    .limit(1)
    .maybeSingle();
  return data?.signed_name ?? null;
}

async function record(row: Record<string, unknown>) {
  const { error } = await db
    .from("payments")
    .upsert(row, { onConflict: "stripe_event_id" });
  if (error) throw new Error(`payments upsert failed: ${error.message}`);
}

// deno-lint-ignore no-explicit-any
async function handle(event: any) {
  const obj = event.data?.object ?? {};
  const paidAt = new Date(
    (event.created ?? Date.now() / 1000) * 1000,
  ).toISOString();

  if (event.type === "checkout.session.completed") {
    const dealId = dealIdFrom(obj.client_reference_id);
    const planId = await planForPaymentLink(obj.payment_link);
    const isSubscription = obj.mode === "subscription";
    const signedName = signedNameFrom(obj.custom_fields);
    // For subscriptions the money is recorded from invoice.paid; this event only ties the subscription to the deal.
    await record({
      stripe_event_id: event.id,
      stripe_object_id: obj.id,
      stripe_customer_id: obj.customer ?? null,
      stripe_subscription_id: obj.subscription ?? null,
      kind: isSubscription ? "first_payment" : "one_time",
      status:
        obj.payment_status === "paid" ||
        obj.payment_status === "no_payment_required"
          ? "paid"
          : "failed",
      amount_cents: isSubscription ? 0 : (obj.amount_total ?? 0),
      currency: obj.currency ?? "usd",
      customer_name: obj.customer_details?.name ?? null,
      customer_email: obj.customer_details?.email ?? null,
      plan_id: planId,
      deal_id: dealId,
      signed_name: signedName,
      paid_at: paidAt,
    });
    // The first invoice can arrive before this event; give it the signature it could not find yet.
    if (obj.subscription && signedName) {
      await db
        .from("payments")
        .update({ signed_name: signedName })
        .eq("stripe_subscription_id", obj.subscription)
        .eq("kind", "first_payment")
        .is("signed_name", null);
    }
    if (obj.subscription && dealId) {
      await db
        .from("payments")
        .update({ deal_id: dealId, plan_id: planId })
        .eq("stripe_subscription_id", obj.subscription)
        .is("deal_id", null);
    }
    if (dealId) {
      const update: Record<string, unknown> = {
        stage: "won",
        updated_at: new Date().toISOString(),
      };
      if (planId) update.categories = [planId];
      await db.from("deals").update(update).eq("id", dealId);
    }
    return;
  }

  if (
    event.type === "invoice.paid" ||
    event.type === "invoice.payment_failed"
  ) {
    const subscriptionId =
      obj.subscription ??
      obj.parent?.subscription_details?.subscription ??
      null;
    const link = await dealForSubscription(subscriptionId);
    const isFirst = obj.billing_reason === "subscription_create";
    await record({
      stripe_event_id: event.id,
      stripe_object_id: obj.id,
      stripe_customer_id: obj.customer ?? null,
      stripe_subscription_id: subscriptionId,
      kind: isFirst ? "first_payment" : "monthly",
      status: event.type === "invoice.paid" ? "paid" : "failed",
      amount_cents:
        event.type === "invoice.paid"
          ? (obj.amount_paid ?? 0)
          : (obj.amount_due ?? 0),
      currency: obj.currency ?? "usd",
      customer_name: obj.customer_name ?? null,
      customer_email: obj.customer_email ?? null,
      plan_id: link.plan_id,
      deal_id: link.deal_id,
      signed_name: isFirst
        ? await signedNameForSubscription(subscriptionId)
        : null,
      paid_at: paidAt,
    });
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405 });
  const payload = await req.text();
  if (!(await verifySignature(payload, req.headers.get("stripe-signature")))) {
    return new Response("Invalid signature", { status: 400 });
  }
  try {
    await handle(JSON.parse(payload));
    return new Response(JSON.stringify({ received: true }), {
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    console.error("stripe_webhook failed", e);
    // A 500 makes Stripe retry the event later.
    return new Response("Webhook handler failed", { status: 500 });
  }
});
