import {
  listLang,
  messageSubject,
  messageSubjectEs,
  type PriceListId,
} from "../billing/billingUtils";

/** The Killer Design page that shows a demo site with a "See plans" button over it. */
export const PREVIEW_PAGE_URL = "https://design.coversmart.io/p/";

// The preview page only frames Killer Design's own demo sites.
const DEMO_HOST =
  /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.skasmylife2410\.workers\.dev$/;

/** The demo's name in its address, or null when the site is not a Killer Design demo. */
export const previewSlug = (siteUrl?: string | null) => {
  if (!siteUrl) return null;
  try {
    const url = new URL(siteUrl);
    if (url.protocol !== "https:") return null;
    return DEMO_HOST.exec(url.hostname)?.[1] ?? null;
  } catch {
    return null;
  }
};

/**
 * The preview link for a demo site: `d` marks the deal won when they pay, `b` puts the business
 * name on the plans, and `l` picks the price list (left out for the main one).
 */
export const previewLinkFor = (
  siteUrl: string,
  dealId?: string | number | null,
  business?: string | null,
  list: PriceListId = "main",
) => {
  const slug = previewSlug(siteUrl);
  if (!slug) return null;
  const url = new URL(slug, PREVIEW_PAGE_URL);
  if (dealId != null && dealId !== "")
    url.searchParams.set("d", String(dealId));
  if (business?.trim()) url.searchParams.set("b", business.trim());
  if (list !== "main") url.searchParams.set("l", list);
  return url.toString();
};

/** The text sent with a preview link, in Spanish for Colombia. */
export const previewMessage = (
  link: string,
  dealName?: string | null,
  list: PriceListId = "main",
) =>
  listLang(list) === "es"
    ? `${messageSubjectEs(dealName)}: aquí está la vista previa. ¿Le gusta? Toque "Ver planes" para escoger un plan: ${link}`
    : `${messageSubject(dealName)} – here is your preview. Like it? Tap "See plans" to pick a plan: ${link}`;
