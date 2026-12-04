import type { DataProvider, ResourceCallbacks } from "ra-core";
import { toSlug } from "@/lib/toSlug";

import type { Website } from "../../types";

type Shortener = DataProvider & {
  shortenUrl: (url: string, alias?: string) => Promise<string>;
};

/** A readable alias from the site name ("Sexy Nails demo" → "sexy-nails-demo"), when long enough to be accepted. */
export const shortLinkAlias = (name: string): string | undefined => {
  const slug = toSlug(name).slice(0, 30).replace(/-$/, "");
  return slug.length >= 5 ? slug : undefined;
};

const shortLinkFor = async (
  dataProvider: DataProvider,
  website: Pick<Website, "url" | "name">,
): Promise<string | null> => {
  try {
    return await (dataProvider as Shortener).shortenUrl(
      website.url,
      shortLinkAlias(website.name),
    );
  } catch (error) {
    // The site is saved either way; the list fills the short link in later.
    console.error("Could not shorten the website link", error);
    return null;
  }
};

/**
 * Every website gets a short link as it is saved: on creation, when its
 * address changes, and on any update while it still has none (the backfill).
 */
export const websiteShortLinkCallbacks: ResourceCallbacks<Website> = {
  resource: "websites",
  beforeCreate: async (params, dataProvider) => {
    if (params.data.short_url || !params.data.url) return params;
    const short_url = await shortLinkFor(dataProvider, {
      url: params.data.url,
      name: params.data.name ?? "",
    });
    return { ...params, data: { ...params.data, short_url } };
  },
  beforeUpdate: async (params, dataProvider) => {
    const previous = params.previousData;
    const url = params.data.url ?? previous?.url;
    const urlChanged = !!params.data.url && params.data.url !== previous?.url;
    if (!url || params.data.short_url || (!urlChanged && previous?.short_url)) {
      return params;
    }
    const short_url = await shortLinkFor(dataProvider, {
      url,
      name: params.data.name ?? previous?.name ?? "",
    });
    return { ...params, data: { ...params.data, short_url } };
  },
};
