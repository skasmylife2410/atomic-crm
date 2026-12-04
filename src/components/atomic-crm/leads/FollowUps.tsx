import { CalendarPlus } from "lucide-react";
import {
  useCreate,
  useGetIdentity,
  useGetList,
  useNotify,
  useUpdate,
} from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Task } from "../types";
import {
  googleCalendarUrl,
  icsContent,
  type CalendarEvent,
} from "./calendarLinks";
import { DUE_PRESETS, describeDue, toLocalInputValue } from "./followUpDates";

/** Door-to-door follow-up types, shown first; any other configured type still works. */
const FOLLOW_UP_TYPES = ["visit", "call", "text", "email", "demo", "follow-up"];

const addressOf = (c: Company): string =>
  [c.address, c.city, c.state_abbr].filter(Boolean).join(", ");

const eventFor = (
  task: Task,
  company: Company,
  typeLabel: string,
): CalendarEvent => ({
  title: `${typeLabel}: ${company.name}`,
  details: [
    task.text,
    company.phone_number ? `Phone: ${company.phone_number}` : "",
  ]
    .filter(Boolean)
    .join("\n"),
  location: addressOf(company),
  start: new Date(task.due_date),
});

/** Downloads a .ics file; iPhone and most Android calendars offer to add it, with a 15 min reminder. */
const openIcs = (event: CalendarEvent, uid: string) => {
  const blob = new Blob([icsContent(event, uid)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "follow-up.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

interface CalendarButtonsProps {
  event: CalendarEvent;
  uid: string;
}

const CalendarButtons = ({ event, uid }: CalendarButtonsProps) => (
  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
    <a
      className="inline-flex items-center gap-1 underline underline-offset-4"
      href={googleCalendarUrl(event)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <CalendarPlus className="size-3.5" />
      Google Calendar
    </a>
    <button
      type="button"
      className="inline-flex items-center gap-1 underline underline-offset-4"
      onClick={() => openIcs(event, uid)}
    >
      <CalendarPlus className="size-3.5" />
      iPhone / Outlook
    </button>
  </div>
);

interface FollowUpsProps {
  company: Company;
}

/** Plan the next step for a business, get a phone reminder, and tick it off when done. */
export const FollowUps = ({ company }: FollowUpsProps) => {
  const { taskTypes } = useConfigurationContext();
  const { identity } = useGetIdentity();
  const notify = useNotify();
  const typeLabel = (value: string) =>
    taskTypes.find((t) => t.value === value)?.label ?? value;
  const typeChoices = [
    ...FOLLOW_UP_TYPES.filter((v) => taskTypes.some((t) => t.value === v)),
  ];

  const { data: tasks = [], refetch } = useGetList<Task>("tasks", {
    pagination: { page: 1, perPage: 50 },
    sort: { field: "due_date", order: "ASC" },
    filter: { company_id: company.id, "done_date@is": null },
  });

  const [text, setText] = useState("");
  const [type, setType] = useState(typeChoices[0] ?? "follow-up");
  const [due, setDue] = useState(() =>
    toLocalInputValue(DUE_PRESETS[1].at(new Date())),
  );
  const [create, { isPending }] = useCreate();
  const [update] = useUpdate();

  const save = () => {
    const dueDate = new Date(due);
    if (Number.isNaN(dueDate.getTime())) {
      notify("Pick a date and time for the follow-up.", { type: "warning" });
      return;
    }
    create(
      "tasks",
      {
        data: {
          company_id: company.id,
          text: text.trim() || `${typeLabel(type)} ${company.name}`,
          type,
          due_date: dueDate.toISOString(),
          sales_id: identity?.id,
        },
      },
      {
        onSuccess: () => {
          setText("");
          refetch();
          notify("Follow-up saved. Add it to your calendar for a reminder.", {
            type: "info",
          });
        },
        onError: () =>
          notify("Could not save the follow-up. Try again.", { type: "error" }),
      },
    );
  };

  const markDone = (task: Task) =>
    update(
      "tasks",
      {
        id: task.id,
        data: { done_date: new Date().toISOString() },
        previousData: task,
      },
      {
        onSuccess: () => refetch(),
        onError: () =>
          notify("Could not update the follow-up. Try again.", {
            type: "error",
          }),
      },
    );

  return (
    <section className="flex flex-col gap-3" aria-labelledby="follow-ups">
      <h3 id="follow-ups" className="text-sm font-semibold">
        Follow-ups
      </h3>

      {tasks.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {tasks.map((task) => {
            const dueDate = new Date(task.due_date);
            const overdue = dueDate.getTime() < Date.now();
            return (
              <li
                key={task.id}
                className="flex items-start gap-3 rounded-lg border border-border p-3"
              >
                <Checkbox
                  className="mt-1"
                  aria-label={`Mark "${task.text}" done`}
                  checked={false}
                  onCheckedChange={() => markDone(task)}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="text-sm">
                    <span className="font-semibold">
                      {typeLabel(task.type)}
                    </span>{" "}
                    {task.text}
                  </div>
                  <div
                    className={cn(
                      "text-xs tabular-nums",
                      overdue
                        ? "font-medium text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {describeDue(dueDate)}
                  </div>
                  <CalendarButtons
                    event={eventFor(task, company, typeLabel(task.type))}
                    uid={`task-${task.id}@killerdesign`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          No follow-up planned. Add the next step before you leave.
        </p>
      )}

      <div className="flex flex-col gap-3 rounded-lg bg-muted p-3">
        <div className="grid grid-cols-[auto_1fr] items-center gap-2">
          <label htmlFor="fu-type" className="text-sm font-medium">
            Next step
          </label>
          <select
            id="fu-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-11 rounded-lg border border-input bg-background px-3 text-base"
          >
            {typeChoices.map((value) => (
              <option key={value} value={value}>
                {typeLabel(value)}
              </option>
            ))}
          </select>
        </div>
        <input
          aria-label="What to do"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. Show the demo to the owner"
          className="h-11 rounded-lg border border-input bg-background px-3 text-base"
        />
        <div className="flex flex-wrap gap-2">
          {DUE_PRESETS.map((preset) => {
            const value = toLocalInputValue(preset.at(new Date()));
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDue(value)}
                aria-pressed={due === value}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm",
                  due === value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <input
          type="datetime-local"
          aria-label="Due date and time"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="h-11 rounded-lg border border-input bg-background px-3 text-base"
        />
        <Button onClick={save} disabled={isPending} className="h-11">
          Save follow-up
        </Button>
      </div>
    </section>
  );
};
