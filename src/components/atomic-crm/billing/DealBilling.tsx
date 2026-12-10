import { Send } from "lucide-react";
import { useGetList, type Identifier } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import { SendSheet, type SendTarget } from "../send/SendSheet";
import { PaymentRows } from "./PaymentRows";
import type { Payment } from "./types";

/** On a deal: send its business the website or the plans, and see what it has paid. */
export const DealBilling = ({
  dealId,
  companyId,
}: {
  dealId: Identifier;
  companyId?: Identifier | null;
}) => {
  const [sending, setSending] = useState<SendTarget | null>(null);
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
      {companyId != null ? (
        <Button
          className="self-start"
          onClick={() => setSending({ companyId })}
        >
          <Send />
          Send website or plans
        </Button>
      ) : null}
      {payments.length ? (
        <PaymentRows payments={payments} showDeal={false} />
      ) : null}
      <SendSheet target={sending} onClose={() => setSending(null)} />
    </div>
  );
};
