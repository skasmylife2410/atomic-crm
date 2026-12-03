import { useTranslate } from "ra-core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

import { CUSTOMIZE_SECTIONS } from "./customize/sectionIds";
import { SETTINGS_TOOLS } from "./tools/settingsTools";

const NavGroup = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-0.5">
    <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">
      {label}
    </p>
    {children}
  </div>
);

const NavLink = ({
  to,
  isActive,
  children,
}: {
  to: string;
  isActive: boolean;
  children: ReactNode;
}) => (
  <Link
    to={to}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted",
      isActive
        ? "bg-muted font-medium"
        : "text-muted-foreground hover:text-foreground",
    )}
  >
    {children}
  </Link>
);

/** Left navigation of the desktop settings: tools first, then customization. */
export const SettingsNav = ({ current }: { current: string }) => {
  const translate = useTranslate();
  return (
    <nav aria-label="Settings" className="hidden w-48 shrink-0 md:block">
      <div className="sticky top-4 flex flex-col gap-6">
        <h1 className="px-3 text-2xl font-semibold">
          {translate("crm.settings.title")}
        </h1>
        <NavGroup label="Tools">
          {SETTINGS_TOOLS.map(({ id, title, Icon }) => (
            <NavLink key={id} to={`/settings/${id}`} isActive={current === id}>
              <Icon className="size-4 shrink-0" />
              {title}
            </NavLink>
          ))}
        </NavGroup>
        <NavGroup label="Customize">
          {CUSTOMIZE_SECTIONS.map(({ id, label, fallback }) => (
            <NavLink key={id} to={`/settings/${id}`} isActive={current === id}>
              {translate(label, { smart_count: 2, _: fallback })}
            </NavLink>
          ))}
        </NavGroup>
      </div>
    </nav>
  );
};
