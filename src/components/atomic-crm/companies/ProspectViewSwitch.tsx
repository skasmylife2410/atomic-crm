import { Columns3, List } from "lucide-react";
import { Link, matchPath, useLocation } from "react-router";
import { cn } from "@/lib/utils";

const VIEWS = [
  { to: "/companies", label: "List", Icon: List, pattern: "/companies/*" },
  { to: "/deals", label: "Board", Icon: Columns3, pattern: "/deals/*" },
];

/**
 * The toolbar takes its own row under the title in both views, so the switch
 * stays in one place when you go from the list to the board.
 */
export const PROSPECT_TOOLBAR = "basis-full flex-wrap";

/** Prospects on the desktop has two views of the same businesses: the list, and the pipeline board. */
export const ProspectViewSwitch = () => {
  const location = useLocation();
  return (
    <nav
      aria-label="Prospects view"
      className="mr-auto flex gap-1 rounded-lg bg-muted p-1"
    >
      {VIEWS.map(({ to, label, Icon, pattern }) => {
        const isActive = matchPath(pattern, location.pathname) != null;
        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium no-underline",
              isActive
                ? "bg-card text-card-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
};
