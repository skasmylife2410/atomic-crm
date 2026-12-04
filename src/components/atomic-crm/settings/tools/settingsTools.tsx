import {
  Download,
  Gauge,
  Globe,
  HeartPulse,
  PhoneOff,
  Plug,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";

import { BackupTool } from "./BackupTool";
import { DataHealthTool } from "./DataHealthTool";
import { DoNotCallTool } from "./DoNotCallTool";
import { IntegrationsTool } from "./IntegrationsTool";
import { OverviewTool } from "./OverviewTool";
import { SecurityTool } from "./SecurityTool";
import { TeamTool } from "./TeamTool";
import { WebsiteMonitorTool } from "./WebsiteMonitorTool";

export type ToolProps = {
  isMobile: boolean;
  openTool: (id: string) => void;
};

export type SettingsTool = {
  id: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  Component: ComponentType<ToolProps>;
};

export const SETTINGS_TOOLS: SettingsTool[] = [
  {
    id: "overview",
    title: "Overview",
    description: "Your workspace at a glance",
    Icon: Gauge,
    Component: OverviewTool,
  },
  {
    id: "health",
    title: "Data health",
    description: "Duplicates, gaps and overdue work",
    Icon: HeartPulse,
    Component: DataHealthTool,
  },
  {
    id: "monitor",
    title: "Website monitor",
    description: "Check that every site answers",
    Icon: Globe,
    Component: WebsiteMonitorTool,
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "What is connected, what to connect",
    Icon: Plug,
    Component: IntegrationsTool,
  },
  {
    id: "dnc",
    title: "Do Not Call",
    description: "Check your numbers against the national list",
    Icon: PhoneOff,
    Component: DoNotCallTool,
  },
  {
    id: "backup",
    title: "Backup & export",
    description: "Download everything, or one list",
    Icon: Download,
    Component: BackupTool,
  },
  {
    id: "team",
    title: "Team",
    description: "Who has access, invites, setup links",
    Icon: Users,
    Component: TeamTool,
  },
  {
    id: "security",
    title: "Security",
    description: "Password and signed-in devices",
    Icon: ShieldCheck,
    Component: SecurityTool,
  },
];

export const findTool = (id: string | undefined) =>
  SETTINGS_TOOLS.find((tool) => tool.id === id);
