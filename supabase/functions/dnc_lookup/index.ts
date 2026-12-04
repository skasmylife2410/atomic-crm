// Automatic Do Not Call check.
//
// GET  -> is a lookup vendor configured, and how many numbers wait for a check.
// POST -> check the numbers that were never checked, or not in the last 31 days
//         (the FTC asks for a re-scrub every 31 days), a batch at a time, and
//         write the answer on each company: on_dnc_registry and dnc_checked_at.
//
// Two callers: a signed-in user from the Do Not Call tool ("Check now"), and
// the nightly pg_cron job, which sends the shared secret DNC_CRON_SECRET in the
// x-dnc-secret header instead of a user token.
//
// The vendor is RealPhoneValidation's DNC Lookup (one number per request, JSON
// output with national_dnc "Y"/"N"). Its base URL can be overridden with
// DNC_API_URL. A response that does not carry national_dnc leaves the company
// unchecked and is counted as an error, so a wrong token or endpoint shows up
// in the tool instead of silently clearing numbers.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { AuthMiddleware } from "../_shared/authentication.ts";
import { corsHeaders, OptionsMiddleware } from "../_shared/cors.ts";
import { supabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { createErrorResponse } from "../_shared/utils.ts";
import { lookupNumber, phoneDigits, staleBefore } from "./lookup.ts";

const TOKEN = Deno.env.get("DNC_API_TOKEN") ?? "";
const CRON_SECRET = Deno.env.get("DNC_CRON_SECRET") ?? "";
const API_URL =
  Deno.env.get("DNC_API_URL") ??
  "https://api.realvalidation.com/rpvWebService/DNCLookup.php";
const DEFAULT_LIMIT = 200;
const MAX_LIMIT = 1000;
const CONCURRENCY = 4;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

type CompanyRow = { id: number; phone_number: string | null };

/** Companies with a number that was never checked, or checked over 31 days ago. */
const pendingCompanies = async (limit: number): Promise<CompanyRow[]> => {
  const { data, error } = await supabaseAdmin
    .from("companies")
    .select("id, phone_number")
    .not("phone_number", "is", null)
    .neq("phone_number", "")
    .or(`dnc_checked_at.is.null,dnc_checked_at.lt.${staleBefore()}`)
    .order("dnc_checked_at", { ascending: true, nullsFirst: true })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).filter((c) => phoneDigits(c.phone_number ?? ""));
};

const pendingCount = async (): Promise<number> => {
  const { count, error } = await supabaseAdmin
    .from("companies")
    .select("id", { count: "exact", head: true })
    .not("phone_number", "is", null)
    .neq("phone_number", "")
    .or(`dnc_checked_at.is.null,dnc_checked_at.lt.${staleBefore()}`);
  if (error) throw error;
  return count ?? 0;
};

const status = async () =>
  json({
    configured: TOKEN.length > 0,
    scheduled: CRON_SECRET.length > 0,
    vendor: "RealPhoneValidation DNC Lookup",
    pending: await pendingCount(),
  });

const run = async (req: Request) => {
  if (!TOKEN) {
    return createErrorResponse(
      409,
      "No lookup vendor configured. Set the DNC_API_TOKEN secret.",
    );
  }
  let limit = DEFAULT_LIMIT;
  try {
    const body = await req.json();
    if (typeof body?.limit === "number") {
      limit = Math.min(Math.max(1, Math.floor(body.limit)), MAX_LIMIT);
    }
  } catch {
    // no body: the default batch size
  }
  const companies = await pendingCompanies(limit);
  const checkedAt = new Date().toISOString();
  let listed = 0;
  let clear = 0;
  let errors = 0;
  const queue = [...companies];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const digits = phoneDigits(next.phone_number ?? "")!;
      const result = await lookupNumber(API_URL, TOKEN, digits);
      if (result.kind === "error") {
        errors++;
        console.error("dnc_lookup: vendor error", {
          company: next.id,
          message: result.message,
        });
        continue;
      }
      const patch: Record<string, unknown> = {
        on_dnc_registry: result.onRegistry,
        dnc_checked_at: checkedAt,
      };
      // A known litigator is not on the registry, but calling one is the costliest mistake there is.
      if (result.litigator) patch.do_not_call = true;
      const { error } = await supabaseAdmin
        .from("companies")
        .update(patch)
        .eq("id", next.id);
      if (error) {
        errors++;
        console.error("dnc_lookup: update failed", { company: next.id, error });
        continue;
      }
      if (result.onRegistry) listed++;
      else clear++;
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return json({
    checked: listed + clear,
    listed,
    clear,
    errors,
    remaining: await pendingCount(),
    checkedAt,
  });
};

const handler = async (req: Request) => {
  try {
    if (req.method === "GET") return await status();
    if (req.method === "POST") return await run(req);
    return createErrorResponse(405, "Method Not Allowed");
  } catch (error) {
    console.error("dnc_lookup: failed", error);
    return createErrorResponse(500, "The check could not run. Try again.");
  }
};

Deno.serve((req) =>
  OptionsMiddleware(req, (req) => {
    // The nightly job has no user; it proves itself with the shared secret.
    const secret = req.headers.get("x-dnc-secret") ?? "";
    if (req.method === "POST" && secret && safeEqual(secret, CRON_SECRET)) {
      return handler(req);
    }
    return AuthMiddleware(req, handler);
  }),
);
