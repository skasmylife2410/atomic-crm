import { useTranslate } from "ra-core";
import { Card } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

import { ActivityLog } from "../activity/ActivityLog";
import { Panel } from "./Panel";

export function DashboardActivityLog() {
  const isMobile = useIsMobile();
  const translate = useTranslate();
  return (
    <Panel
      id="latest-activity"
      title={translate("crm.dashboard.latest_activity", {
        _: "Latest activity",
      })}
    >
      {isMobile ? (
        <ActivityLog pageSize={10} />
      ) : (
        <Card className="gap-0 p-4">
          <ActivityLog pageSize={10} />
        </Card>
      )}
    </Panel>
  );
}
