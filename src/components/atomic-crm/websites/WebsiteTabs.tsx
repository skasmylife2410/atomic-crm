import { Link } from "react-router";
import { cn } from "@/lib/utils";

import { useWebsiteTab, type WebsiteTab } from "./useWebsiteTab";

const TAB =
  "flex min-h-10 flex-auto items-center justify-center rounded-md px-2 text-[0.8125rem] font-medium whitespace-nowrap no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Websites has three sections: the demos to send, your own sites, and design
 * ideas by type of business. Ideas has its own pages, so these are links.
 */
export const WebsiteTabs = ({ active }: { active: WebsiteTab | "ideas" }) => {
  const [, setTab] = useWebsiteTab();
  const tabs = [
    { id: "demos", label: "Customer demos", to: "/websites" },
    { id: "mine", label: "My sites", to: "/websites" },
    { id: "ideas", label: "Ideas", to: "/options" },
  ] as const;
  return (
    <nav
      aria-label="Website sections"
      className="flex w-full max-w-md gap-1 rounded-lg bg-muted p-1"
    >
      {tabs.map(({ id, label, to }) => (
        <Link
          key={id}
          to={to}
          aria-current={active === id ? "page" : undefined}
          onClick={() => {
            if (id !== "ideas") setTab(id);
          }}
          className={cn(
            TAB,
            active === id
              ? "bg-card text-card-foreground shadow-xs"
              : "text-muted-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};
