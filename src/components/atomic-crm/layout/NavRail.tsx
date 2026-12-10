import {
  BookOpen,
  CreditCard,
  Globe,
  Home,
  Send,
  Settings,
  Store,
} from "lucide-react";
import { CanAccess, useGetIdentity, useTranslate } from "ra-core";
import { useState, type ComponentType, type SVGProps } from "react";
import { Link, matchPath, useLocation } from "react-router";
import { UserMenu } from "@/components/admin/user-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";
import { SendSheet, type SendTarget } from "../send/SendSheet";
import {
  AgentsMenu,
  ChangelogMenuItem,
  ContactsMenu,
  ImportFromJsonMenuItem,
  ProfileMenu,
  UsersMenu,
} from "./UserMenuItems";

type Item = {
  to: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Route patterns that light this item up. */
  patterns: string[];
};

// The four screens worked in every day. The pipeline board is a view of
// Prospects, and the design ideas are a tab of Websites.
const SCREENS: Item[] = [
  { to: "/", label: "Today", Icon: Home, patterns: ["/"] },
  {
    to: "/companies",
    label: "Prospects",
    Icon: Store,
    patterns: ["/companies/*", "/deals/*"],
  },
  {
    to: "/websites",
    label: "Websites",
    Icon: Globe,
    patterns: ["/websites/*", "/options/*"],
  },
  {
    to: "/payments",
    label: "Billing",
    Icon: CreditCard,
    patterns: ["/payments/*"],
  },
];

const PLAYBOOK: Item = {
  to: "/playbook",
  label: "Playbook",
  Icon: BookOpen,
  patterns: ["/playbook/*"],
};

const SETTINGS: Item = {
  to: "/settings",
  label: "Settings",
  Icon: Settings,
  patterns: ["/settings/*"],
};

const RailLink = ({ to, label, Icon, patterns }: Item) => {
  const location = useLocation();
  const isActive = patterns.some((pattern) =>
    matchPath(pattern, location.pathname),
  );
  return (
    <Link
      to={to}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold no-underline transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
      )}
    >
      <Icon className="size-5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
      <span className="truncate">{label}</span>
    </Link>
  );
};

/** The desktop navigation rail: sending on top, then one entry per screen, in the words the owner uses. */
export const NavRail = () => {
  const { darkModeLogo, lightModeLogo, title } = useConfigurationContext();
  const { identity } = useGetIdentity();
  const translate = useTranslate();
  const [sending, setSending] = useState<SendTarget | null>(null);

  return (
    <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <Link
        to="/"
        className="flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-5 no-underline"
      >
        <img className="[.light_&]:hidden h-7" src={darkModeLogo} alt="" />
        <img className="[.dark_&]:hidden h-7" src={lightModeLogo} alt="" />
        <span className="truncate font-heading text-lg font-bold">{title}</span>
      </Link>
      <div className="p-3 pb-0">
        <Button
          className="h-10 w-full justify-start gap-3 px-3"
          onClick={() => setSending({})}
        >
          <Send className="size-5" />
          Send a website
        </Button>
      </div>
      <nav
        aria-label={translate("crm.navigation.label", { _: "Main" })}
        className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
      >
        {SCREENS.map((item) => (
          <RailLink key={item.to} {...item} />
        ))}
        <div className="my-2 border-t border-sidebar-border" />
        <RailLink {...PLAYBOOK} />
        <CanAccess resource="configuration" action="edit">
          <RailLink {...SETTINGS} />
        </CanAccess>
      </nav>
      <div className="flex shrink-0 items-center gap-1 border-t border-sidebar-border p-3">
        <UserMenu>
          <ProfileMenu />
          <CanAccess resource="sales" action="list">
            <UsersMenu />
          </CanAccess>
          <ContactsMenu />
          <AgentsMenu />
          <ImportFromJsonMenuItem />
          <ChangelogMenuItem />
        </UserMenu>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{identity?.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{title}</p>
        </div>
      </div>
      <SendSheet target={sending} onClose={() => setSending(null)} />
    </aside>
  );
};
