import MobileHeader from "../layout/MobileHeader";
import { MobileContent } from "../layout/MobileContent";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { DashboardActivityLog } from "./DashboardActivityLog";
import { todayLabel } from "./dashboardData";
import { DashboardStats } from "./DashboardStats";
import { FollowUpsPanel } from "./FollowUpsPanel";
import { SendToday } from "./SendToday";
import { SmartLists } from "./SmartLists";

const Wrapper = ({ children }: { children: React.ReactNode }) => {
  const { darkModeLogo, lightModeLogo, title } = useConfigurationContext();
  return (
    <>
      <MobileHeader>
        <div className="flex items-center gap-2 text-secondary-foreground no-underline py-3">
          <img
            className="[.light_&]:hidden h-6"
            src={darkModeLogo}
            alt={title}
          />
          <img
            className="[.dark_&]:hidden h-6"
            src={lightModeLogo}
            alt={title}
          />
          <h1 className="text-xl font-semibold">{title}</h1>
        </div>
      </MobileHeader>
      <MobileContent>{children}</MobileContent>
    </>
  );
};

/** Today on the phone, in the order to work it: send, call, follow up. The stages live in Prospects. */
export const MobileDashboard = () => (
  <Wrapper>
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Today · {todayLabel()}</p>
        <DashboardStats />
      </div>
      <SendToday />
      <SmartLists />
      <FollowUpsPanel />
      <DashboardActivityLog />
    </div>
  </Wrapper>
);
