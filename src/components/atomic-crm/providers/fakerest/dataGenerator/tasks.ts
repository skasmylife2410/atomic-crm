import { datatype, lorem, random } from "faker/locale/en_US";

import { defaultTaskTypes } from "../../../root/defaultConfiguration";
import type { Task } from "../../../types";
import type { Db } from "./types";
import { randomDate } from "./utils";

export const type: string[] = [
  "email",
  "email",
  "email",
  "email",
  "email",
  "email",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "call",
  "demo",
  "lunch",
  "meeting",
  "follow-up",
  "follow-up",
  "thank-you",
  "ship",
  "none",
];

const DAY = 24 * 60 * 60 * 1000;

const FOLLOW_UPS = [
  { type: "visit", text: "Stop by and show the demo site" },
  { type: "call", text: "Call the owner about the quote" },
  { type: "text", text: "Text the preview link" },
  { type: "follow-up", text: "Check if they decided on a plan" },
];

/** Next steps planned for rated businesses, from a few days late to next week. */
const generateCompanyFollowUps = (db: Db, firstId: number): Task[] =>
  db.companies
    .filter((company) => company.lead_status && datatype.boolean())
    .map((company, index) => {
      const followUp = random.arrayElement(FOLLOW_UPS);
      const due = new Date(
        Date.now() + datatype.number({ min: -3, max: 7 }) * DAY,
      );
      due.setHours(datatype.number({ min: 9, max: 17 }), 0, 0, 0);
      return {
        id: firstId + index,
        company_id: company.id,
        type: followUp.type,
        text: followUp.text,
        due_date: due.toISOString(),
        done_date: undefined,
        sales_id: 0,
        created_at: randomDate(new Date(Date.now() - 14 * DAY)).toISOString(),
      };
    });

export const generateTasks = (db: Db) => {
  const contactTasks = Array.from(Array(400).keys()).map<Task>((id) => {
    const contact = random.arrayElement(db.contacts);
    contact.nb_tasks = (contact.nb_tasks ?? 0) + 1;
    return {
      id,
      contact_id: contact.id,
      type: random.arrayElement(defaultTaskTypes).value,
      text: lorem.sentence(),
      due_date: randomDate(
        datatype.boolean() ? new Date() : new Date(contact.first_seen),
        new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
      ).toISOString(),
      done_date: undefined,
      sales_id: 0,
      created_at: randomDate(new Date(contact.first_seen)).toISOString(),
    };
  });
  return [...contactTasks, ...generateCompanyFollowUps(db, 400)];
};
