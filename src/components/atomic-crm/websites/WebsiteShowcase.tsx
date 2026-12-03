import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Monitor,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import type { Website } from "../types";
import { useWebsiteActions } from "./useWebsiteActions";
import { websiteHost, type CompanyNames } from "./websitePortfolio";
import { websiteStatus } from "./websiteStatuses";
import { WebsiteStatusLabel } from "./WebsiteStatusLabel";

type Device = "phone" | "desktop";

const SWIPE_DISTANCE = 60;
// Past this many sites, dots stop being countable and only the "2 of 30" text shows.
const MAX_DOTS = 12;

/**
 * Full-screen presenter: one live, usable site at a time, to walk a client
 * through every site of their business (or the whole portfolio).
 */
export const WebsiteShowcase = ({
  websites,
  startIndex = 0,
  companyNames,
  onClose,
}: {
  websites: Website[];
  startIndex?: number;
  companyNames: CompanyNames;
  onClose: () => void;
}) => {
  const isMobile = useIsMobile();
  const [index, setIndex] = useState(startIndex);
  const [device, setDevice] = useState<Device>("desktop");
  const swipeStart = useRef<number | null>(null);
  // Focus the presenter itself, not its first button, so arrow keys page
  // through the sites straight away.
  const popupRef = useRef<HTMLDivElement>(null);
  const { shareLink, copyLink, canShare } = useWebsiteActions();

  const count = websites.length;
  const website = websites[Math.min(index, count - 1)];
  const goTo = (next: number) => setIndex((next + count) % count);
  const previous = () => goTo(index - 1);
  const next = () => goTo(index + 1);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Arrow keys already move between the Desktop / Phone buttons.
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-slot="toggle-group"]')) return;
      if (event.key === "ArrowLeft") setIndex((i) => (i - 1 + count) % count);
      if (event.key === "ArrowRight") setIndex((i) => (i + 1) % count);
    };
    // Capture phase: the dialog stops arrow keys from bubbling up to window.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [count]);

  // The site itself swallows touches, so swipes are read on the bars around it.
  const onPointerDown = (event: PointerEvent) => {
    swipeStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null || count < 2) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (distance > SWIPE_DISTANCE) previous();
    if (distance < -SWIPE_DISTANCE) next();
  };

  if (!website) return null;
  const business =
    website.company_id != null
      ? companyNames.get(website.company_id)
      : undefined;
  const showPhoneFrame = !isMobile && device === "phone";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        ref={popupRef}
        initialFocus={popupRef}
        showCloseButton={false}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-background p-0 ring-0 sm:max-w-none data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <header
          className="flex shrink-0 items-center gap-2 border-b px-3 sm:gap-3 sm:px-4"
          style={{
            paddingTop: "env(safe-area-inset-top)",
            minHeight: "calc(3.5rem + env(safe-area-inset-top))",
          }}
        >
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-sm font-semibold sm:text-base">
              {website.name}
            </DialogTitle>
            <DialogDescription className="flex min-w-0 items-center gap-2 text-xs">
              <WebsiteStatusLabel status={websiteStatus(website)} />
              <span aria-hidden="true">·</span>
              <span className="truncate">
                {business ?? websiteHost(website.url)}
              </span>
            </DialogDescription>
          </div>
          {isMobile ? null : (
            <ToggleGroup
              value={[device]}
              onValueChange={([value]) => value && setDevice(value as Device)}
              variant="outline"
              size="sm"
              spacing={0}
              aria-label="Screen size"
            >
              <ToggleGroupItem value="desktop" className="gap-1.5 px-2.5">
                <Monitor />
                Desktop
              </ToggleGroupItem>
              <ToggleGroupItem value="phone" className="gap-1.5 px-2.5">
                <Smartphone />
                Phone
              </ToggleGroupItem>
            </ToggleGroup>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={canShare ? "Share link" : "Copy link"}
            onClick={() => (canShare ? shareLink(website) : copyLink(website))}
          >
            <Share />
          </Button>
          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open in a new tab"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <ExternalLink />
          </a>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label="Close" />}
          >
            <X />
          </DialogClose>
        </header>

        <div
          className={cn(
            "flex min-h-0 flex-1 items-center justify-center bg-muted",
            isMobile ? null : "p-4",
          )}
        >
          <div
            className={cn(
              "overflow-hidden bg-background",
              showPhoneFrame
                ? "h-full max-h-[844px] w-[390px] rounded-[2rem] border-[6px] border-foreground"
                : "size-full",
              !showPhoneFrame && !isMobile ? "rounded-md border" : null,
            )}
          >
            <iframe
              key={website.id}
              src={website.url}
              title={website.name}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              className="size-full border-0"
            />
          </div>
        </div>

        {count > 1 ? (
          <footer
            className="flex shrink-0 touch-pan-y items-center gap-3 border-t px-3 pt-2 sm:px-4"
            style={{
              paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
            }}
          >
            <Button
              variant="outline"
              size="lg"
              onClick={previous}
              aria-label="Previous site"
            >
              <ChevronLeft />
              <span className="max-sm:sr-only">Previous</span>
            </Button>
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              {count <= MAX_DOTS ? (
                <div className="flex items-center gap-1.5">
                  {websites.map((site, position) => (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => goTo(position)}
                      aria-label={`Show ${site.name}`}
                      aria-current={position === index}
                      className="grid size-6 place-items-center rounded-full"
                    >
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          position === index
                            ? "bg-foreground"
                            : "border border-muted-foreground",
                        )}
                      />
                    </button>
                  ))}
                </div>
              ) : null}
              <span className="text-xs text-muted-foreground tabular-nums">
                {index + 1} of {count}
              </span>
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={next}
              aria-label="Next site"
            >
              <span className="max-sm:sr-only">Next</span>
              <ChevronRight />
            </Button>
          </footer>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
