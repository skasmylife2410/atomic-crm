import { useNotify, useUpdate } from "ra-core";

import type { Website, WebsiteStatus } from "../types";
import { websiteStatusLabel } from "./websiteStatuses";

/** The link to hand out: the short one when the site has it. */
export const shareableLink = (website: Pick<Website, "url" | "short_url">) =>
  website.short_url || website.url;

const canShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

// Copy, share and status changes shared by the card menu and Present mode.
export const useWebsiteActions = () => {
  const notify = useNotify();
  const [update] = useUpdate<Website>();

  const copyLink = async (website: Website) => {
    try {
      await navigator.clipboard.writeText(shareableLink(website));
      notify("Link copied", { type: "success" });
    } catch {
      notify("Could not copy the link. Press and hold it to copy instead.", {
        type: "error",
      });
    }
  };

  const shareLink = async (website: Website) => {
    try {
      await navigator.share({
        title: website.name,
        url: shareableLink(website),
      });
    } catch (error) {
      // Closing the share sheet is not an error worth reporting.
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copyLink(website);
    }
  };

  const setStatus = (website: Website, status: WebsiteStatus) =>
    update(
      "websites",
      { id: website.id, data: { status }, previousData: website },
      {
        onSuccess: () =>
          notify(`${website.name} is now ${websiteStatusLabel(status)}`, {
            type: "success",
          }),
        onError: () =>
          notify("Could not change the status. Try again.", { type: "error" }),
      },
    );

  return { copyLink, shareLink, setStatus, canShare: canShare() };
};
