import {
  BookOpen,
  Bot,
  Columns3,
  CreditCard,
  Globe,
  Home,
  Palette,
  Store,
  Users,
} from "lucide-react";
import { CanAccess, useGetIdentity, useTranslate } from "ra-core";
import type { ComponentType, SVGProps } from "react";
import { Link, matchPath, useLocation } from "react-router";
import { UserMenu } from "@/components/admin/user-menu";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";
import {
  ChangelogMenuItem,
  ImportFromJsonMenuItem,
  ProfileMenu,
  SettingsMenu,
  UsersMenu,
} from "./UserMenuItems";

type Item = {
  to: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Route patterns that light this item up. */
  patterns: string[];
};

/** The desktop navigation rail: one entry per screen, in the words the owner uses. */
export const NavRail = () => {
  const { darkModeLogo, lightModeLogo, title } = useConfigurationContext();
  const { identity } = useGetIdentity();
  const location = useLocation();
  const translate = useTranslate();

  const items: Item[] = [
    { to: "/", label: "Today", Icon: Home, patterns: ["/"] },
    {
      to: "/companies",
      label: "Prospects",
      Icon: Store,
      patterns: ["/companies/*"],
    },
    {
      to: "/contacts",
      label: translate("resources.contacts.name", { smart_count: 2 }),
      Icon: Users,
      patterns: ["/contacts/*"],
    },
    { to: "/deals", label: "Pipeline", Icon: Columns3, patterns: ["/deals/*"] },
    {
      to: "/websites",
      label: "Websites",
      Icon: Globe,
      patterns: ["/websites/*"],
    },
    {
      to: "/options",
      label: "Options",
      Icon: Palette,
      patterns: ["/options/*"],
    },
    {
      to: "/playbook",
      label: "Playbook",
      Icon: BookOpen,
      patterns: ["/playbook/*"],
    },
    { to: "/agents", label: "Agents", Icon: Bot, patterns: ["/agents/*"] },
    {
      to: "/payments",
      label: "Billing",
      Icon: CreditCard,
      patterns: ["/payments/*"],
    },
  ];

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
      <nav
        aria-label={translate("crm.navigation.label", { _: "Main" })}
        className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
      >
        {items.map(({ to, label, Icon, patterns }) => {
          const isActive = patterns.some((pattern) =>
            matchPath(pattern, location.pathname),
          );
          return (
            <Link
              key={to}
              to={to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold no-underline transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon
                className="size-5 shrink-0"
                strokeWidth={isActive ? 2.25 : 1.75}
              />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="flex shrink-0 items-center gap-1 border-t border-sidebar-border p-3">
        <UserMenu>
          <ProfileMenu />
          <CanAccess resource="sales" action="list">
            <UsersMenu />
          </CanAccess>
          <CanAccess resource="configuration" action="edit">
            <SettingsMenu />
          </CanAccess>
          <ImportFromJsonMenuItem />
          <ChangelogMenuItem />
        </UserMenu>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{identity?.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{title}</p>
        </div>
      </div>
    </aside>
  );
};
