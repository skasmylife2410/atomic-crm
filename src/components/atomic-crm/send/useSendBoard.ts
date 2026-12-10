import { useGetList } from "ra-core";
import { useMemo } from "react";

import { PAYMENT_QUERY } from "../billing/billingUtils";
import type { Payment } from "../billing/types";
import { useProspects } from "../mobile/useProspects";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Interaction, Website } from "../types";
import { buildSendBoard } from "./sendBoard";

const WEBSITE_QUERY = {
  pagination: { page: 1, perPage: 500 },
  sort: { field: "created_at", order: "DESC" as const },
};

const SENT_QUERY = {
  pagination: { page: 1, perPage: 500 },
  sort: { field: "date", order: "DESC" as const },
  filter: { outcome: "sent" },
};

/** Every business with its card, demos, last send and payment, sorted into what to do next. */
export const useSendBoard = () => {
  const { dealStages, dealPipelineStatuses } = useConfigurationContext();
  const { companies, dealByCompany, isPending } = useProspects();
  const websites = useGetList<Website>("websites", WEBSITE_QUERY);
  const payments = useGetList<Payment>("payments", PAYMENT_QUERY);
  const sent = useGetList<Interaction>("interactions", SENT_QUERY);

  const board = useMemo(
    () =>
      buildSendBoard({
        companies,
        dealByCompany,
        websites: websites.data ?? [],
        payments: payments.data ?? [],
        sent: sent.data ?? [],
        stages: dealStages,
        wonStages: dealPipelineStatuses,
      }),
    [
      companies,
      dealByCompany,
      websites.data,
      payments.data,
      sent.data,
      dealStages,
      dealPipelineStatuses,
    ],
  );

  return {
    ...board,
    payments: payments.data ?? [],
    // The sends too: without them a business would show the wrong "sent" day for a moment.
    isPending:
      isPending || websites.isPending || payments.isPending || sent.isPending,
  };
};
