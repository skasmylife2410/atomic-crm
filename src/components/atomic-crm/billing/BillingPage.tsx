import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { SendQueue } from "../send/SendQueue";
import { SendSheet, type SendTarget } from "../send/SendSheet";
import { useSendBoard } from "../send/useSendBoard";
import { formatCents, paidTotals } from "./billingUtils";
import { PaymentRows } from "./PaymentRows";
import { PlanPrices } from "./PlanPrices";
import type { Payment } from "./types";

const TotalsLine = ({
  payments,
  currency,
  label,
}: {
  payments: Payment[];
  currency: string;
  label?: string;
}) => {
  const { thisMonth, allTime } = paidTotals(payments, new Date(), currency);
  return (
    <p className="text-sm text-muted-foreground">
      {label ? `${label}: ` : ""}
      <span className="font-semibold text-foreground tabular-nums">
        {formatCents(thisMonth, currency)}
      </span>{" "}
      this month ·{" "}
      <span className="font-semibold text-foreground tabular-nums">
        {formatCents(allTime, currency)}
      </span>{" "}
      all time
    </p>
  );
};

// Dollars and pesos are never added together: pesos get their own line once any arrive.
const Totals = ({ payments }: { payments: Payment[] }) => {
  const hasPesos = payments.some((p) => p.currency.toLowerCase() === "cop");
  return (
    <div className="flex flex-col gap-1">
      <TotalsLine payments={payments} currency="usd" />
      {hasPesos ? (
        <TotalsLine payments={payments} currency="cop" label="Colombia" />
      ) : null}
    </div>
  );
};

const Box = ({
  isMobile,
  className,
  children,
}: {
  isMobile: boolean;
  className?: string;
  children: React.ReactNode;
}) =>
  isMobile ? (
    <div className={className}>{children}</div>
  ) : (
    <Card className={className}>
      <CardContent>{children}</CardContent>
    </Card>
  );

/** Who owes, who is next, who paid, then the price list. Everything here ends in the Send screen. */
const BillingContent = ({ isMobile }: { isMobile: boolean }) => {
  const board = useSendBoard();
  const [sending, setSending] = useState<SendTarget | null>(null);
  if (board.isPending) return null;
  return (
    <div className="flex flex-col gap-6">
      <Totals payments={board.payments} />
      <div
        className={cn(
          "grid gap-6",
          !isMobile && "items-start lg:grid-cols-[1.15fr_1.15fr_0.7fr]",
        )}
      >
        <Box isMobile={isMobile}>
          <SendQueue
            title="Waiting to pay"
            businesses={board.waiting}
            empty="Nobody yet. A business shows up here once you send it a demo or the plans."
            action="Send again"
            onSend={(companyId) => setSending({ companyId })}
          />
        </Box>
        <Box isMobile={isMobile}>
          <SendQueue
            title="Ready to send"
            businesses={board.ready}
            empty="No demo is waiting. A business shows up here when its demo is on the Websites screen."
            action="Send"
            isPrimary
            onSend={(companyId) => setSending({ companyId })}
          />
        </Box>
        <Box isMobile={isMobile}>
          <section className="flex flex-col gap-1">
            <h2 className="text-base font-semibold">Paid</h2>
            <PaymentRows payments={board.payments} />
          </section>
        </Box>
      </div>
      <Box isMobile={isMobile}>
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Plans and prices</h2>
          <PlanPrices onSend={(plan) => setSending({ planId: plan.id })} />
        </section>
      </Box>
      <SendSheet target={sending} onClose={() => setSending(null)} />
    </div>
  );
};

export const BillingPage = () => (
  <div className="mt-4 mb-12 flex flex-col gap-4">
    <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
    <BillingContent isMobile={false} />
  </div>
);

export const BillingPageMobile = () => (
  <>
    <MobileHeader>
      <h1 className="text-xl font-semibold">Billing</h1>
    </MobileHeader>
    <MobileContent>
      <BillingContent isMobile />
    </MobileContent>
  </>
);
