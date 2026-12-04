/** Quick due-date choices for a follow-up, all at 10 AM local time unless noted. */

export interface DuePreset {
  label: string;
  at: (now: Date) => Date;
}

const atTen = (base: Date, addDays: number): Date => {
  const d = new Date(base);
  d.setDate(d.getDate() + addDays);
  d.setHours(10, 0, 0, 0);
  return d;
};

export const DUE_PRESETS: DuePreset[] = [
  {
    label: "In 2 hours",
    at: (now) => {
      const d = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      d.setSeconds(0, 0);
      return d;
    },
  },
  { label: "Tomorrow", at: (now) => atTen(now, 1) },
  { label: "In 3 days", at: (now) => atTen(now, 3) },
  { label: "Next week", at: (now) => atTen(now, 7) },
];

/** Value for <input type="datetime-local">, in the device's own time zone. */
export const toLocalInputValue = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** "Overdue", "Today 3:00 PM", "Tomorrow 10:00 AM" or "Fri, Dec 5 10:00 AM". */
export const describeDue = (due: Date, now: Date = new Date()): string => {
  const time = due.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (due.getTime() < now.getTime())
    return `Overdue · ${due.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${time}`;
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(due) - startOfDay(now)) / 86400000);
  if (days === 0) return `Today ${time}`;
  if (days === 1) return `Tomorrow ${time}`;
  return `${due.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} ${time}`;
};
