import { DashboardActivityLog } from "./DashboardActivityLog";
import { todayLabel } from "./dashboardData";
import { DashboardStats } from "./DashboardStats";
import { FollowUpsPanel } from "./FollowUpsPanel";
import { PipelineSummary } from "./PipelineSummary";
import { SendToday } from "./SendToday";
import { SmartLists } from "./SmartLists";

/** Home screen: what to send, what is due, who to work next, where deals stand, what happened. */
export const Dashboard = () => (
  <div className="mt-4 mb-12 flex flex-col gap-6">
    <div className="flex flex-col gap-0.5">
      <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
      <p className="text-sm text-muted-foreground">{todayLabel()}</p>
    </div>
    <DashboardStats />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
        <SendToday />
        <FollowUpsPanel />
        <SmartLists />
      </div>
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
        <PipelineSummary />
        <DashboardActivityLog />
      </div>
    </div>
  </div>
);
