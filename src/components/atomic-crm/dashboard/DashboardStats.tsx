import { CalendarCheck, Flame, Globe, Wallet } from "lucide-react";
import { useGetIdentity, useGetList } from "ra-core";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { Link } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

import {
  formatCents,
  PAYMENT_QUERY,
  paidTotals,
} from "../billing/billingUtils";
import type { Payment } from "../billing/types";
import { useProspects } from "../mobile/useProspects";
import type { Website } from "../types";
import { countDue } from "./dashboardData";
import { useOpenTasks } from "./useOpenTasks";

const TILE =
  "flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card p-4";

const Stat = ({
  label,
  value,
  detail,
  to,
  Icon,
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  to?: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}) => {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
        <span className="truncate">{label}</span>
        <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
      </span>
      <span className="font-heading text-[28px] font-bold leading-9 tracking-tight tabular-nums">
        {value}
      </span>
      <span className="truncate text-xs text-muted-foreground">{detail}</span>
    </>
  );
  return to ? (
    <Link
      to={to}
      className={`${TILE} no-underline outline-none hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50`}
    >
      {body}
    </Link>
  ) : (
    <div className={TILE}>{body}</div>
  );
};

const LINE_LINK =
  "font-semibold text-foreground underline-offset-2 hover:underline";

/**
 * The four numbers to check first thing: what is due, who is hot, what is live,
 * what came in. Tiles on the desktop; one line on the phone, where the screen
 * belongs to what to do next.
 */
export const DashboardStats = () => {
  const isMobile = useIsMobile();
  const { identity } = useGetIdentity();
  const { data: tasks = [] } = useOpenTasks();
  const { companies } = useProspects();
  const { data: websites = [] } = useGetList<Website>("websites", {
    pagination: { page: 1, perPage: 1000 },
  });
  const { data: payments = [], isError: paymentsFailed } = useGetList<Payment>(
    "payments",
    PAYMENT_QUERY,
  );

  const mine = tasks.filter((task) => task.sales_id === identity?.id);
  const { due, overdue } = countDue(mine);
  const green = companies.filter((c) => c.lead_status === "green").length;
  const warm = companies.filter((c) => c.lead_status === "warm").length;
  const live = websites.filter((w) => w.status === "live").length;
  const preview = websites.filter((w) => w.status === "preview").length;
  const { thisMonth, allTime } = paidTotals(payments);

  if (isMobile) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link to="/tasks" className={LINE_LINK}>
          {due} due
        </Link>
        {overdue > 0 ? ` (${overdue} overdue)` : ""} ·{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {green + warm}
        </span>{" "}
        hot ·{" "}
        <Link to="/websites" className={LINE_LINK}>
          {live} live
        </Link>{" "}
        ·{" "}
        <Link to="/payments" className={LINE_LINK}>
          {paymentsFailed ? "–" : formatCents(thisMonth)}
        </Link>{" "}
        this month
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat
        label="Follow-ups due"
        Icon={CalendarCheck}
        value={due}
        detail={overdue > 0 ? `${overdue} overdue` : "Nothing overdue"}
      />
      <Stat
        label="Hot leads"
        Icon={Flame}
        value={green + warm}
        detail={`${green} green · ${warm} warm`}
      />
      <Stat
        label="Websites live"
        Icon={Globe}
        value={live}
        detail={`${preview} in preview`}
        to="/websites"
      />
      <Stat
        label="Paid this month"
        Icon={Wallet}
        value={paymentsFailed ? "–" : formatCents(thisMonth)}
        detail={
          paymentsFailed
            ? "Could not load payments"
            : allTime > 0
              ? `${formatCents(allTime)} all time`
              : "No payments yet"
        }
        to="/payments"
      />
    </div>
  );
};
