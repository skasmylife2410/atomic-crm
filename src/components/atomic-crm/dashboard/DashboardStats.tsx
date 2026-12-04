import { useGetIdentity, useGetList } from "ra-core";
import type { ReactNode } from "react";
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
  "flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-card p-4";

const Stat = ({
  label,
  value,
  detail,
  to,
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  to?: string;
}) => {
  const body = (
    <>
      <span className="truncate text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <span className="text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </span>
      <span className="truncate text-xs text-muted-foreground">{detail}</span>
    </>
  );
  return to ? (
    <Link
      to={to}
      className={`${TILE} outline-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50`}
    >
      {body}
    </Link>
  ) : (
    <div className={TILE}>{body}</div>
  );
};

/** The four numbers to check first thing: what is due, who is hot, what is live, what came in. */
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

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Stat
        label="Follow-ups due"
        value={due}
        detail={overdue > 0 ? `${overdue} overdue` : "Nothing overdue"}
        // Phones have a tasks screen; on desktop the list is right below.
        to={isMobile ? "/tasks" : undefined}
      />
      <Stat
        label="Hot leads"
        value={green + warm}
        detail={`${green} green · ${warm} warm`}
      />
      <Stat
        label="Websites live"
        value={live}
        detail={`${preview} in preview`}
        to="/websites"
      />
      <Stat
        label="Paid this month"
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
