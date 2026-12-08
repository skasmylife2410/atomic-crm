import { ReferenceField } from "@/components/admin/reference-field";
import { TextField } from "@/components/admin/text-field";
import { RecordContextProvider } from "ra-core";

import { formatCents } from "./billingUtils";
import type { Payment } from "./types";

const KIND_LABEL: Record<Payment["kind"], string> = {
  first_payment: "First payment",
  monthly: "Monthly",
  one_time: "One-time",
};

// Renewals of prepaid yearly plans arrive as "monthly" invoices; their plan ids end in "-year".
const kindLabel = (p: Payment) =>
  p.kind === "monthly" && p.plan_id?.endsWith("-year")
    ? "Yearly"
    : KIND_LABEL[p.kind];

const dateOf = (p: Payment) =>
  new Date(p.paid_at ?? p.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const PaymentRows = ({
  payments,
  showDeal = true,
}: {
  payments: Payment[];
  showDeal?: boolean;
}) => {
  if (!payments.length) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No payments yet. They show up here as soon as Stripe reports them.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-border">
      {payments.map((p) => (
        <RecordContextProvider key={p.id} value={p}>
          <li className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">
                {showDeal && p.deal_id ? (
                  <ReferenceField
                    source="deal_id"
                    reference="deals"
                    link="show"
                  >
                    <TextField source="name" />
                  </ReferenceField>
                ) : (
                  (p.customer_name ?? p.customer_email ?? "Unlinked payment")
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {dateOf(p)} · {kindLabel(p)}
                {p.status === "failed" ? " · " : ""}
                {p.status === "failed" ? (
                  <span className="font-medium text-destructive">Failed</span>
                ) : null}
                {p.signed_name ? ` · Signed by ${p.signed_name}` : ""}
              </div>
            </div>
            <div className="text-sm font-semibold tabular-nums">
              {formatCents(p.amount_cents, p.currency)}
            </div>
          </li>
        </RecordContextProvider>
      ))}
    </ul>
  );
};
