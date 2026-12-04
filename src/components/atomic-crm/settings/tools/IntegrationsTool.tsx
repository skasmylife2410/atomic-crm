import { useQuery } from "@tanstack/react-query";
import { useDataProvider, useGetList } from "ra-core";
import { Skeleton } from "@/components/ui/skeleton";

import { workerHealth } from "../../agents/agentRequests";
import type { BillingPlan, Payment } from "../../billing/types";
import { scrubSummary } from "../../calling/registryScrub";
import type { CrmDataProvider } from "../../providers/types";
import { config } from "../../root/config";
import type { AgentRequest, Company } from "../../types";
import { integrationsFrom } from "./integrations";
import { StateDot, ToolPanel } from "./ToolLayout";

const ALL = {
  pagination: { page: 1, perPage: 1000 },
  sort: { field: "id", order: "ASC" as const },
};

/** Every channel in one list: what works today, what to connect, in the owner's words. */
export const IntegrationsTool = () => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const companies = useGetList<Company>("companies", ALL);
  const plans = useGetList<BillingPlan>("billing_plans", ALL);
  const payments = useGetList<Payment>("payments", ALL);
  const requests = useGetList<AgentRequest>("agent_requests", ALL);
  const dnc = useQuery({
    queryKey: ["dnc_lookup", "status"],
    queryFn: () => dataProvider.getDncLookupStatus(),
    retry: false,
  });

  // Plans and payments are optional: a workspace without billing still has a list.
  if (companies.isPending || requests.isPending) {
    return <Skeleton className="h-96 rounded-xl" />;
  }

  const integrations = integrationsFrom({
    inboundEmail: config.inboundEmail,
    supabaseUrl: config.supabaseUrl,
    isDemo: Boolean(config.isDemo),
    plans: plans.data ?? [],
    payments: payments.data ?? [],
    scrub: scrubSummary(companies.data ?? []),
    dnc: dnc.data ?? null,
    dncError: dnc.isError,
    worker: workerHealth(requests.data ?? []),
  });
  const connected = integrations.filter((i) => i.state === "good").length;

  return (
    <ToolPanel
      title="Integrations"
      description={`${connected} of ${integrations.length} working. Everything runs from your own phone number and mail account unless it says otherwise.`}
    >
      <ul className="divide-y">
        {integrations.map((integration) => (
          <li key={integration.id} className="flex gap-3 px-4 py-3">
            <span className="mt-1.5">
              <StateDot state={integration.state} />
            </span>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium">{integration.name}</h4>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {integration.status}
              </p>
              {integration.connect.length > 0 ? (
                <ul className="mt-2 flex flex-col gap-1 border-l pl-3 text-sm">
                  {integration.connect.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </ToolPanel>
  );
};
