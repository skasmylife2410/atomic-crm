import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CreditCard, Globe, Home, Send, Store } from "lucide-react";
import { useTranslate } from "ra-core";
import { useState } from "react";
import { Link, matchPath, useLocation } from "react-router";

import { SendSheet, type SendTarget } from "../send/SendSheet";

// The route patterns that light each tab up.
const TABS = {
  "/": ["/"],
  "/companies": ["/companies/*", "/deals/*"],
  "/websites": ["/websites/*", "/options/*"],
  "/payments": ["/payments/*"],
};

export const MobileNavigation = () => {
  const location = useLocation();
  const translate = useTranslate();
  const [sending, setSending] = useState<SendTarget | null>(null);

  const isActive = (tab: keyof typeof TABS) =>
    TABS[tab].some((pattern) => matchPath(pattern, location.pathname));

  // Check if the app is running as a PWA (standalone mode)
  const isPwa = window.matchMedia("(display-mode: standalone)").matches;
  // Check if it's iOS on the web
  const isWebiOS = /iPad|iPod|iPhone/.test(window.navigator.userAgent);

  return (
    <>
      <nav
        aria-label={translate("crm.navigation.label")}
        className="fixed bottom-0 left-0 right-0 z-50 h-14 border-t border-border bg-card"
        style={
          isPwa && isWebiOS
            ? {
                // iOS bug: even though viewport is set correctly, the bottom safe area inset is not accounted for
                // So we manually add some padding to avoid the navigation being too close to the home bar
                paddingBottom: 15,
                // We use box-sizing: border-box, so the height contains the padding.
                // To actually increase the padding, we need to increase the height as well
                height: "calc(var(--spacing) * 14 + 15px)",
              }
            : undefined
        }
      >
        {/* Five equal columns with Send in the middle, so every label fits
            even on a 320px-wide phone. */}
        <div className="mx-auto grid h-full max-w-md grid-cols-5 items-center px-1">
          <NavigationButton
            href="/"
            Icon={Home}
            label="Today"
            isActive={isActive("/")}
          />
          <NavigationButton
            href="/companies"
            Icon={Store}
            label="Prospects"
            isActive={isActive("/companies")}
          />
          <button
            type="button"
            onClick={() => setSending({})}
            className="flex h-auto w-full min-w-0 cursor-pointer flex-col items-center gap-1 rounded-md py-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="-mt-6 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
              <Send className="size-6" aria-hidden="true" />
            </span>
            <span className={LABEL}>Send</span>
          </button>
          <NavigationButton
            href="/websites"
            Icon={Globe}
            label="Websites"
            isActive={isActive("/websites")}
          />
          <NavigationButton
            href="/payments"
            Icon={CreditCard}
            label="Billing"
            isActive={isActive("/payments")}
          />
        </div>
      </nav>
      <SendSheet target={sending} onClose={() => setSending(null)} />
    </>
  );
};

const LABEL =
  "max-w-full truncate text-[0.625rem] leading-none font-medium max-[359px]:text-[0.5625rem]";

const NavigationButton = ({
  href,
  Icon,
  label,
  isActive,
}: {
  href: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  isActive: boolean;
}) => (
  <Link
    to={href}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({ variant: "ghost" }),
      "flex-col gap-1 h-auto w-full min-w-0 px-0 py-2 rounded-md",
      isActive ? "text-primary" : "text-muted-foreground",
    )}
  >
    <Icon className="size-6" />
    <span className={LABEL}>{label}</span>
  </Link>
);
