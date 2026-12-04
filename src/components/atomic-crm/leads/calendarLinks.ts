/**
 * "Add to calendar" links for a follow-up, so the phone's own calendar sends the reminder.
 * No server, no account: Google Calendar opens prefilled, and the .ics file works with
 * Apple Calendar, Outlook and most Android calendars.
 */

export type CalendarEvent = {
  title: string;
  details?: string;
  location?: string;
  start: Date;
  /** Minutes; defaults to 30. */
  durationMinutes?: number;
};

const DEFAULT_MINUTES = 30;
const REMINDER_MINUTES = 15;

/** 20261204T153000Z */
export const toUtcStamp = (date: Date): string =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

const endOf = (event: CalendarEvent): Date =>
  new Date(
    event.start.getTime() +
      (event.durationMinutes ?? DEFAULT_MINUTES) * 60 * 1000,
  );

export const googleCalendarUrl = (event: CalendarEvent): string => {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toUtcStamp(event.start)}/${toUtcStamp(endOf(event))}`,
  });
  if (event.details) params.set("details", event.details);
  if (event.location) params.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

/** Escape text per RFC 5545 (backslash, semicolon, comma, newline). */
const escapeIcs = (value: string): string =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

export const icsContent = (event: CalendarEvent, uid: string): string => {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Killer Design//CRM//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toUtcStamp(new Date())}`,
    `DTSTART:${toUtcStamp(event.start)}`,
    `DTEND:${toUtcStamp(endOf(event))}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    ...(event.details ? [`DESCRIPTION:${escapeIcs(event.details)}`] : []),
    ...(event.location ? [`LOCATION:${escapeIcs(event.location)}`] : []),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(event.title)}`,
    `TRIGGER:-PT${REMINDER_MINUTES}M`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
};

export const icsDataUrl = (event: CalendarEvent, uid: string): string =>
  `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent(event, uid))}`;
