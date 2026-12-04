import { Card } from "@/components/ui/card";

import { useProspects } from "../mobile/useProspects";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { summarizeStages } from "./dashboardData";
import { Panel, PanelLink } from "./Panel";

/** How many deals sit at each stage, with a thin bar to compare them at a glance. */
export const PipelineSummary = () => {
  const { dealStages, currency } = useConfigurationContext();
  const { deals, isPending } = useProspects();
  if (isPending) return null;

  const stages = summarizeStages(dealStages, deals);
  const most = Math.max(1, ...stages.map((stage) => stage.count));
  const money = (amount: number) =>
    amount.toLocaleString("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });

  return (
    <Panel
      id="pipeline"
      title="Pipeline"
      action={<PanelLink to="/deals">Open board</PanelLink>}
    >
      <Card className="gap-0 p-4">
        {deals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No deals yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {stages.map((stage) => (
              <li key={stage.value} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate">{stage.label}</span>
                  <span className="shrink-0 tabular-nums">
                    {stage.amount > 0 ? (
                      <span className="mr-2 text-muted-foreground">
                        {money(stage.amount)}
                      </span>
                    ) : null}
                    <span className="font-medium">{stage.count}</span>
                  </span>
                </div>
                <div aria-hidden="true" className="h-1 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground"
                    style={{ width: `${(stage.count / most) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Panel>
  );
};
