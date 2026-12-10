import { useStore } from "ra-core";

/** The two halves of the portfolio: demos built for businesses, and your own sites. */
export type WebsiteTab = "demos" | "mine";

/** The section of Websites last opened, remembered between visits. */
export const useWebsiteTab = () =>
  useStore<WebsiteTab>("websites.tab", "demos");
