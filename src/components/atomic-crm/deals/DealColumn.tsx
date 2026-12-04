import { Droppable } from "@hello-pangea/dnd";
import { Mail } from "lucide-react";
import { useGetManyAggregate } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import { EmailBusinessesDialog } from "../companies/EmailBusinessesDialog";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Deal } from "../types";
import { findDealLabel } from "./dealUtils";
import { DealCard } from "./DealCard";

export const DealColumn = ({
  stage,
  deals,
}: {
  stage: string;
  deals: Deal[];
}) => {
  const totalAmount = deals.reduce((sum, deal) => sum + deal.amount, 0);
  const { dealStages, currency } = useConfigurationContext();
  return (
    <div className="flex min-w-56 flex-1 flex-col pb-8">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate font-heading text-sm font-semibold">
            {findDealLabel(dealStages, stage)}
          </h3>
          <span className="shrink-0 rounded-sm bg-muted px-1.5 text-xs font-semibold tabular-nums text-muted-foreground">
            {deals.length}
          </span>
        </div>
        <p className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {totalAmount.toLocaleString("en-US", {
            notation: "compact",
            style: "currency",
            currency,
            currencyDisplay: "narrowSymbol",
            minimumSignificantDigits: 3,
          })}
        </p>
      </div>
      <EmailStageButton deals={deals} />
      <Droppable droppableId={stage}>
        {(droppableProvided, snapshot) => (
          <div
            ref={droppableProvided.innerRef}
            {...droppableProvided.droppableProps}
            className={`mt-2 flex min-h-24 flex-1 flex-col gap-2 rounded-xl p-2 transition-colors ${
              snapshot.isDraggingOver ? "bg-accent" : "bg-muted/50"
            }`}
          >
            {deals.map((deal, index) => (
              <DealCard key={deal.id} deal={deal} index={index} />
            ))}
            {droppableProvided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

/** Write one email to every business in this stage, from the mail app with everyone in BCC. */
const EmailStageButton = ({ deals }: { deals: Deal[] }) => {
  const [open, setOpen] = useState(false);
  const ids = [...new Set(deals.map((d) => d.company_id).filter(Boolean))];
  const { data: companies = [] } = useGetManyAggregate<Company>(
    "companies",
    { ids },
    { enabled: ids.length > 0 },
  );
  if (ids.length === 0) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="mt-1 h-7 self-start text-xs text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Mail className="size-3.5" />
        Email {ids.length}
      </Button>
      <EmailBusinessesDialog
        companies={companies}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
};
