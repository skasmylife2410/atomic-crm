import { useGetList } from "ra-core";
import { Card, CardContent } from "@/components/ui/card";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { formatCents, PAYMENT_QUERY, paidTotals } from "./billingUtils";
import { PaymentRows } from "./PaymentRows";
import { PlanCards } from "./PlanCards";
import type { Payment } from "./types";

const Totals = ({ payments }: { payments: Payment[] }) => {
  const { thisMonth, allTime } = paidTotals(payments);
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-lg border border-border p-3">
        <div className="text-xs text-muted-foreground">This month</div>
        <div className="text-2xl font-semibold tabular-nums">
          {formatCents(thisMonth)}
        </div>
      </div>
      <div className="rounded-lg border border-border p-3">
        <div className="text-xs text-muted-foreground">All time</div>
        <div className="text-2xl font-semibold tabular-nums">
          {formatCents(allTime)}
        </div>
      </div>
    </div>
  );
};

const BillingContent = () => {
  const { data: payments = [], isPending } = useGetList<Payment>(
    "payments",
    PAYMENT_QUERY,
  );
  return (
    <div className="flex flex-col gap-6">
      {isPending ? null : <Totals payments={payments} />}
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Send a payment link</h2>
        <PlanCards />
      </section>
      <section className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">Payments</h2>
        {isPending ? null : <PaymentRows payments={payments} />}
      </section>
    </div>
  );
};

export const BillingPage = () => (
  <div className="mt-4 max-w-3xl">
    <Card>
      <CardContent>
        <BillingContent />
      </CardContent>
    </Card>
  </div>
);

export const BillingPageMobile = () => (
  <>
    <MobileHeader>
      <h1 className="text-xl font-semibold">Billing</h1>
    </MobileHeader>
    <MobileContent>
      <BillingContent />
    </MobileContent>
  </>
);
