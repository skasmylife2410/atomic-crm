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
    <div className="flex-1 pb-8">
      <div className="flex flex-col items-center">
        <h3 className="text-base font-medium">
          {findDealLabel(dealStages, stage)}
        </h3>
        <p className="text-sm text-muted-foreground">
          {totalAmount.toLocaleString("en-US", {
            notation: "compact",
            style: "currency",
            currency,
            currencyDisplay: "narrowSymbol",
            minimumSignificantDigits: 3,
          })}
        </p>
        <EmailStageButton deals={deals} />
      </div>
      <Droppable droppableId={stage}>
        {(droppableProvided, snapshot) => (
          <div
            ref={droppableProvided.innerRef}
            {...droppableProvided.droppableProps}
            className={`flex flex-col rounded-2xl mt-2 gap-2 ${
              snapshot.isDraggingOver ? "bg-muted" : ""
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
        className="mt-1 h-7 text-xs text-muted-foreground"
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
