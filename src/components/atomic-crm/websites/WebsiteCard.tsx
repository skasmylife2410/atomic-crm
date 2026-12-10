import { ExternalLink, Presentation, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import type { Website } from "../types";
import { WebsiteActionsMenu } from "./WebsiteActionsMenu";
import { websiteKindLabel } from "./websiteKinds";
import { shareableLink } from "./useWebsiteActions";
import { websiteHost } from "./websitePortfolio";
import { websiteStatus } from "./websiteStatuses";
import { WebsitePreview } from "./WebsitePreview";
import { WebsiteStatusLabel } from "./WebsiteStatusLabel";

const MOBILE_PREVIEW_SCALE = 0.3;

export const WebsiteCard = ({
  website,
  title = website.name,
  business,
  onEdit,
  onPresent,
  onSend,
}: {
  website: Website;
  // A shorter name to show when the card sits under its business heading.
  title?: string;
  // Left out when the card already sits under its business heading.
  business?: string;
  onEdit: () => void;
  onPresent: () => void;
  // Set for a demo built for a business: sending it is then the main thing to do.
  onSend?: () => void;
}) => {
  // On a phone the preview sits beside the details at a smaller size, so a
  // card takes a third of the screen instead of all of it.
  const isMobile = useIsMobile();
  const isArchived = websiteStatus(website) === "archived";
  return (
    <Card
      className={cn(
        "gap-0 p-0",
        isMobile ? "flex-row" : "flex-col",
        isArchived ? "opacity-70" : null,
      )}
    >
      <button
        type="button"
        onClick={onPresent}
        aria-label={`Present ${website.name}`}
        className={cn(
          "group flex shrink-0 justify-center bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          isMobile ? "items-start border-r p-2" : "border-b p-4",
        )}
      >
        <WebsitePreview
          url={website.url}
          name={website.name}
          scale={isMobile ? MOBILE_PREVIEW_SCALE : undefined}
        />
      </button>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-2",
          isMobile ? "p-3 pl-3" : "p-4",
        )}
      >
        <div className="flex items-start gap-1">
          <h3
            className={cn(
              "min-w-0 flex-1 font-medium leading-snug",
              isMobile ? "line-clamp-2" : "truncate",
            )}
            title={website.name}
          >
            {title}
          </h3>
          <WebsiteActionsMenu
            website={website}
            onEdit={onEdit}
            onPresent={onPresent}
          />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <WebsiteStatusLabel status={websiteStatus(website)} />
          <span>{websiteKindLabel(website.kind)}</span>
          {business ? (
            <span className="max-w-full truncate">{business}</span>
          ) : null}
        </div>
        <a
          href={shareableLink(website)}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-xs text-muted-foreground underline-offset-2 hover:underline"
        >
          {website.short_url
            ? website.short_url.replace(/^https?:\/\//, "")
            : websiteHost(website.url)}
        </a>
        {website.description ? (
          <p
            className={cn(
              "text-sm text-muted-foreground",
              isMobile ? "line-clamp-2" : "line-clamp-3",
            )}
          >
            {website.description}
          </p>
        ) : null}
        <div className="@container mt-auto flex gap-2 pt-1">
          {onSend ? (
            <Button
              size="sm"
              className="flex-1"
              onClick={onSend}
              aria-label={`Send ${website.name}`}
            >
              <Send />
              Send
            </Button>
          ) : (
            <a
              href={website.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "sm" }), "flex-1")}
            >
              <ExternalLink />
              Open site
            </a>
          )}
          {isMobile && !onSend ? null : (
            <Button
              variant="outline"
              size="sm"
              onClick={onPresent}
              aria-label={`Present ${website.name}`}
            >
              <Presentation />
              <span className="@max-[11rem]:sr-only">Present</span>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
