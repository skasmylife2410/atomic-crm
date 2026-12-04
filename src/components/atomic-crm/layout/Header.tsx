import { RefreshButton } from "@/components/admin/refresh-button";
import { ThemeModeToggle } from "@/components/admin/theme-mode-toggle";

import { GlobalSearchButton } from "../search/GlobalSearchButton";

/** The desktop top bar: search on the left, the small tools on the right. The screens are in the rail. */
const Header = () => (
  <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-6">
    <GlobalSearchButton />
    <div className="flex items-center gap-1">
      <ThemeModeToggle />
      <RefreshButton />
    </div>
  </header>
);

export default Header;
