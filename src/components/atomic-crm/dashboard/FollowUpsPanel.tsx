import { Card } from "@/components/ui/card";

import { TasksListByDueDate } from "../tasks/TasksListByDueDate";
import { Panel } from "./Panel";

/** Your open follow-ups, overdue first, then today, tomorrow, this week and later. */
export const FollowUpsPanel = () => (
  <Panel id="follow-ups" title="Follow-ups">
    <Card className="gap-0 p-4">
      <TasksListByDueDate
        emptyPlaceholder={
          <p className="text-sm text-muted-foreground">
            Nothing planned. Open a business from the smart lists and add its
            next step.
          </p>
        }
      />
    </Card>
  </Panel>
);
