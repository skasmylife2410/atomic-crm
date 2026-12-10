import {
  BookOpen,
  Bot,
  ChevronRight,
  Globe,
  ListTodo,
  Menu,
  Settings,
  StickyNote,
  UserPlus,
  Users,
} from "lucide-react";
import { useGetIdentity, useTranslate } from "ra-core";
import { useState, type ComponentType, type SVGProps } from "react";
import { Link, useMatch } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import { ContactCreateSheet } from "../contacts/ContactCreateSheet";
import { NoteCreateSheet } from "../notes/NoteCreateSheet";
import { TaskCreateSheet } from "../tasks/TaskCreateSheet";
import { WebsiteCreateSheet } from "../websites/WebsiteSheets";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

// The screens that are not in the bottom bar: opened now and then, not all day.
const LINKS: { to: string; label: string; hint: string; Icon: Icon }[] = [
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
];

const USERS = {
  to: "/sales",
  label: "Users",
  hint: "Invite someone or resend their link",
  Icon: UserPlus,
};

const SETTINGS = {
  to: "/settings",
  label: "Settings",
  hint: "Profile, language, sign out",
  Icon: Settings,
};

type Adding = "contact" | "note" | "task" | "website";

/** The header's menu button: the screens outside the bottom bar, and the things to add from anywhere. */
export const MobileMenu = () => {
  const translate = useTranslate();
  const { identity } = useGetIdentity();
  const contact_id = useMatch("/contacts/:id/*")?.params.id;
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState<Adding | null>(null);

  const links = [
    ...LINKS,
    ...(identity?.administrator ? [USERS] : []),
    SETTINGS,
  ];
  const additions: { id: Adding; label: string; Icon: Icon }[] = [
    {
      id: "contact",
      label: translate("resources.contacts.forcedCaseName"),
      Icon: UserPlus,
    },
    {
      id: "task",
      label: translate("resources.tasks.forcedCaseName"),
      Icon: ListTodo,
    },
    {
      id: "note",
      label: translate("resources.notes.forcedCaseName"),
      Icon: StickyNote,
    },
    {
      id: "website",
      label: translate("resources.websites.forcedCaseName", { _: "Website" }),
      Icon: Globe,
    },
  ];
  const sheetFor = (id: Adding) => ({
    open: adding === id,
    onOpenChange: (next: boolean) => setAdding(next ? id : null),
  });

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        aria-label="Menu"
        onClick={() => setOpen(true)}
      >
        <Menu className="size-5" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]"
          aria-describedby={undefined}
        >
          <SheetHeader className="pb-2">
            <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
          </SheetHeader>
          <ul className="divide-y divide-border px-4">
            {links.map(({ to, label, hint, Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center gap-3 py-2.5"
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {hint}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 px-4 pt-4">
            <h3 className="text-sm font-semibold">Add new</h3>
            <div className="grid grid-cols-2 gap-2">
              {additions.map(({ id, label, Icon }) => (
                <Button
                  key={id}
                  variant="outline"
                  className="h-11 justify-start"
                  onClick={() => {
                    setOpen(false);
                    setAdding(id);
                  }}
                >
                  <Icon />
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <ContactCreateSheet {...sheetFor("contact")} />
      <NoteCreateSheet {...sheetFor("note")} contact_id={contact_id} />
      <TaskCreateSheet {...sheetFor("task")} contact_id={contact_id} />
      <WebsiteCreateSheet {...sheetFor("website")} />
    </>
  );
};
