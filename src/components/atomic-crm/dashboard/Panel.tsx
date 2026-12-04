import type { ReactNode } from "react";
import { Link } from "react-router";

/** A titled dashboard section; the heading names the region for screen readers. */
export const Panel = ({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3">
    <div className="flex min-h-6 items-center justify-between gap-3">
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

export const PanelLink = ({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) => (
  <Link
    to={to}
    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
  >
    {children}
  </Link>
);
