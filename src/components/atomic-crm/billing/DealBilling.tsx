import { useGetList, type Identifier } from "ra-core";

import { PaymentRows } from "./PaymentRows";
import { PlanCards } from "./PlanCards";
import type { Payment } from "./types";

export const DealBilling = ({ dealId }: { dealId: Identifier }) => {
  const { data: payments = [] } = useGetList<Payment>("payments", {
    pagination: { page: 1, perPage: 50 },
    sort: { field: "paid_at", order: "DESC" },
    filter: { deal_id: dealId, "amount_cents@gt": 0 },
  });
  return (
    <div className="m-4 flex flex-col gap-3">
      <span className="text-xs text-muted-foreground tracking-wide">
        Billing
      </span>
      <PlanCards dealId={dealId} />
      {payments.length ? (
        <PaymentRows payments={payments} showDeal={false} />
      ) : null}
    </div>
  );
};
