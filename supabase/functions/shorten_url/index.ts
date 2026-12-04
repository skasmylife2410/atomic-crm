import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { AuthMiddleware } from "../_shared/authentication.ts";
import { corsHeaders, OptionsMiddleware } from "../_shared/cors.ts";
import { createErrorResponse } from "../_shared/utils.ts";
import { shortenUrl } from "./shorten.ts";

// Any logged-in user may shorten a link; the shorteners are public services,
// so the only thing to guard is that the input is a web address.
const handler = async (req: Request) => {
  if (req.method !== "POST") {
    return createErrorResponse(405, "Method Not Allowed");
  }
  let body: { url?: unknown; alias?: unknown };
  try {
    body = await req.json();
  } catch {
    return createErrorResponse(400, "Invalid JSON payload");
  }
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const alias = typeof body.alias === "string" ? body.alias : undefined;
  if (!/^https?:\/\/\S+$/i.test(url)) {
    return createErrorResponse(400, "url must start with http:// or https://");
  }
  try {
    const short_url = await shortenUrl(url, alias);
    return new Response(JSON.stringify({ short_url }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error) {
    console.error("shorten_url: no shortener answered", { url, error });
    return createErrorResponse(502, "No link shortener answered. Try again.");
  }
};

Deno.serve((req) =>
  OptionsMiddleware(req, (req) => AuthMiddleware(req, handler)),
);
