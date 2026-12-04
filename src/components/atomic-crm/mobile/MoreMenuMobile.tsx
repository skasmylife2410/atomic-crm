import {
  BookOpen,
  Bot,
  ChevronRight,
  CreditCard,
  Globe,
  LayoutTemplate,
  ListTodo,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { useGetIdentity } from "ra-core";
import { Link } from "react-router";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";

const ITEMS = [
  {
    to: "/websites",
    label: "Websites",
    hint: "Your sites and samples",
    Icon: Globe,
  },
  {
    to: "/options",
    label: "Options",
    hint: "Design ideas by type of business",
    Icon: LayoutTemplate,
  },
  {
    to: "/playbook",
    label: "Playbook",
    hint: "Close the sale, move the domain, hand off",
    Icon: BookOpen,
  },
  {
    to: "/agents",
    label: "Agents",
    hint: "Who does what, and what they are doing",
    Icon: Bot,
  },
  {
    to: "/payments",
    label: "Billing",
    hint: "Payment links and payments",
    Icon: CreditCard,
  },
  {
    to: "/tasks",
    label: "Tasks",
    hint: "Follow-ups and reminders",
    Icon: ListTodo,
  },
  {
    to: "/contacts",
    label: "Contacts",
    hint: "Owners and managers",
    Icon: Users,
  },
];

export const MoreMenuMobile = () => {
  const { identity } = useGetIdentity();
  const items = [
    ...ITEMS,
    ...(identity?.administrator
      ? [
          {
            to: "/sales",
            label: "Users",
            hint: "Invite someone or resend their link",
            Icon: UserPlus,
          },
        ]
      : []),
    {
      to: "/settings",
      label: "Settings",
      hint: "Profile, language, sign out",
      Icon: Settings,
    },
  ];
  return (
    <>
      <MobileHeader>
        <h1 className="text-xl font-semibold">More</h1>
      </MobileHeader>
      <MobileContent>
        <ul className="divide-y divide-border rounded-xl border border-border">
          {items.map(({ to, label, hint, Icon }) => (
            <li key={to}>
              <Link to={to} className="flex items-center gap-3 px-4 py-3.5">
                <Icon className="size-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{label}</div>
                  <div className="text-xs text-muted-foreground">{hint}</div>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </MobileContent>
    </>
  );
};

MoreMenuMobile.path = "/more";
