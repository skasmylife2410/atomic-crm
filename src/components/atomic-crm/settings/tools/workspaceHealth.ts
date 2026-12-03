import type { Company, Contact, Deal, Task } from "../../types";

// Deals in these stages are closed even when the configuration does not
// list them as pipeline end states (the dashboard treats "lost" the same way).
const CLOSED_STAGES = ["lost"];

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** A deal still being worked: not archived, not won (or any end stage), not lost. */
export const isOpenDeal = (deal: Deal, endStages: string[]) =>
  !deal.archived_at &&
  !CLOSED_STAGES.includes(deal.stage) &&
  !endStages.includes(deal.stage);

export const openDeals = (deals: Deal[], endStages: string[]) =>
  deals.filter((deal) => isOpenDeal(deal, endStages));

export const pipelineValue = (deals: Deal[], endStages: string[]) =>
  openDeals(deals, endStages).reduce(
    (total, deal) => total + (Number(deal.amount) || 0),
    0,
  );

export const contactName = (contact: Contact) =>
  [contact.first_name, contact.last_name].filter(Boolean).join(" ") ||
  "Unnamed contact";

const emailsOf = (contact: Contact) =>
  (contact.email_jsonb ?? [])
    .map(({ email }) => email?.trim().toLowerCase())
    .filter((email): email is string => Boolean(email));

const hasPhone = (contact: Contact) =>
  (contact.phone_jsonb ?? []).some(({ number }) => number?.trim());

/** Contacts that share an email address: likely the same person twice. */
export const duplicateContacts = (contacts: Contact[]) => {
  const byEmail = new Map<string, Contact[]>();
  for (const contact of contacts) {
    for (const email of new Set(emailsOf(contact))) {
      byEmail.set(email, [...(byEmail.get(email) ?? []), contact]);
    }
  }
  return [...byEmail.entries()]
    .filter(([, sharing]) => sharing.length > 1)
    .map(([email, sharing]) => ({ email, contacts: sharing }));
};

/** Contacts you cannot reach: no email and no phone number. */
export const unreachableContacts = (contacts: Contact[]) =>
  contacts.filter(
    (contact) => emailsOf(contact).length === 0 && !hasPhone(contact),
  );

export const isOverdue = (task: Task, now: Date) =>
  !task.done_date &&
  Boolean(task.due_date) &&
  new Date(task.due_date) < startOfDay(now);

export const overdueTasks = (tasks: Task[], now: Date) =>
  tasks.filter((task) => isOverdue(task, now));

export const tasksDueToday = (tasks: Task[], now: Date) => {
  const today = startOfDay(now).getTime();
  return tasks.filter(
    (task) =>
      !task.done_date &&
      Boolean(task.due_date) &&
      startOfDay(new Date(task.due_date)).getTime() === today,
  );
};

/** Open deals whose expected closing date has passed. */
export const dealsPastClosingDate = (
  deals: Deal[],
  endStages: string[],
  now: Date,
) =>
  openDeals(deals, endStages).filter(
    (deal) =>
      deal.expected_closing_date != null &&
      new Date(deal.expected_closing_date) < startOfDay(now),
  );

export const companiesWithoutContacts = (companies: Company[]) =>
  companies.filter((company) => (company.nb_contacts ?? 0) === 0);
