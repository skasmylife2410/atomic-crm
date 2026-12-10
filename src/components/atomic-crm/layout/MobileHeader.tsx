import { GlobalSearchButton } from "../search/GlobalSearchButton";
import { MobileMenu } from "./MobileMenu";

// The search and the menu live here rather than in each screen: there is no
// Cmd+K on a phone, so this header is the only place reachable from every
// mobile page.
const MobileHeader = ({ children }: { children: React.ReactNode }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-10 flex h-14 w-full items-center justify-between gap-2 border-b border-border bg-card pr-2 pl-4">
      {children}
      <div className="flex shrink-0 items-center">
        <GlobalSearchButton variant="icon" />
        <MobileMenu />
      </div>
    </header>
  );
};

export default MobileHeader;
