import { ChevronRight } from "lucide-react";
import { useCreatePath, type Identifier } from "ra-core";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Skeleton } from "@/components/ui/skeleton";

import { useConfigurationContext } from "../../root/ConfigurationContext";
import { StateDot, ToolMessage, ToolPanel } from "./ToolLayout";
import { useWorkspaceRecords } from "./useWorkspaceRecords";
import {
  companiesWithoutContacts,
  contactName,
  dealsPastClosingDate,
  duplicateContacts,
  overdueTasks,
  unreachableContacts,
} from "./workspaceHealth";

// Past this, a check lists the first few and says how many more there are.
const MAX_LISTED = 8;

type Finding = { key: Identifier | string; label: ReactNode; detail?: string };

type Check = {
  id: string;
  title: string;
  why: string;
  findings: Finding[];
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

/** Checks the data for duplicates, gaps and things gone stale. */
export const DataHealthTool = ({ isMobile }: { isMobile: boolean }) => {
  const records = useWorkspaceRecords();
  const { dealPipelineStatuses } = useConfigurationContext();
  const createPath = useCreatePath();

  if (records.isPending) {
    return <Skeleton className="h-80 rounded-xl" />;
  }
  if (records.error) {
    return (
      <ToolPanel>
        <ToolMessage>
          Could not load your data to check it. Try again.
        </ToolMessage>
      </ToolPanel>
    );
  }

  const now = new Date();
  const show = (resource: string, id: Identifier, text: ReactNode) => (
    <Link
      to={createPath({ resource, id, type: "show" })}
      className="underline-offset-2 hover:underline"
    >
      {text}
    </Link>
  );
  const contactsById = new Map(
    records.contacts.map((contact) => [contact.id, contact]),
  );
  const companiesById = new Map(
    records.companies.map((company) => [company.id, company]),
  );

  const checks: Check[] = [
    {
      id: "duplicates",
      title: "Possible duplicate contacts",
      why: "Two contacts share an email address. Open one and merge it into the other.",
      findings: duplicateContacts(records.contacts).map(
        ({ email, contacts }) => ({
          key: email,
          label: (
            <span className="flex flex-wrap gap-x-2">
              {contacts.map((contact, index) => (
                <span key={contact.id}>
                  {show("contacts", contact.id, contactName(contact))}
                  {index < contacts.length - 1 ? "," : null}
                </span>
              ))}
            </span>
          ),
          detail: email,
        }),
      ),
    },
    {
      id: "unreachable",
      title: "Contacts with no email or phone",
      why: "You have no way to reach them yet.",
      findings: unreachableContacts(records.contacts).map((contact) => ({
        key: contact.id,
        label: show("contacts", contact.id, contactName(contact)),
      })),
    },
    {
      id: "overdue",
      title: "Overdue tasks",
      why: "Open tasks whose due date has passed.",
      findings: overdueTasks(records.tasks, now).map((task) => {
        // A task is about a contact, a business, or both: link the contact first.
        const contact =
          task.contact_id != null ? contactsById.get(task.contact_id) : null;
        const company =
          task.company_id != null ? companiesById.get(task.company_id) : null;
        return {
          key: task.id,
          label: contact
            ? show(
                "contacts",
                contact.id,
                `${task.text} · ${contactName(contact)}`,
              )
            : company
              ? show("companies", company.id, `${task.text} · ${company.name}`)
              : task.text,
          detail: `Due ${formatDate(task.due_date)}`,
        };
      }),
    },
    {
      id: "late-deals",
      title: "Deals past their closing date",
      why: "Still open after the date you expected to close them. Update the date or the stage.",
      findings: dealsPastClosingDate(
        records.deals,
        dealPipelineStatuses,
        now,
      ).map((deal) => ({
        key: deal.id,
        label: isMobile ? deal.name : show("deals", deal.id, deal.name),
        detail: `Expected ${formatDate(deal.expected_closing_date!)}`,
      })),
    },
    {
      id: "empty-companies",
      title: "Companies with no contacts",
      why: "Add the person you talk to there, so tasks and notes have a home.",
      findings: companiesWithoutContacts(records.companies).map((company) => ({
        key: company.id,
        label: show("companies", company.id, company.name),
      })),
    },
  ];
  const issues = checks.filter((check) => check.findings.length > 0).length;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {issues === 0
          ? "All five checks pass."
          : `${issues} of ${checks.length} checks found something to look at.`}
        {records.isPartial
          ? " Only the first 1,000 records of each list were checked."
          : null}
      </p>
      <ToolPanel className="divide-y overflow-hidden">
        {checks.map((check) => (
          <HealthCheck key={check.id} check={check} />
        ))}
      </ToolPanel>
    </div>
  );
};

const HealthCheck = ({ check }: { check: Check }) => {
  const count = check.findings.length;
  const summary = (
    <>
      <StateDot state={count === 0 ? "good" : "warning"} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{check.title}</span>
        <span className="block text-xs text-muted-foreground">
          {count === 0 ? "None found" : check.why}
        </span>
      </span>
      <span className="text-sm tabular-nums text-muted-foreground">
        {count.toLocaleString()}
      </span>
    </>
  );
  if (count === 0) {
    return <div className="flex items-center gap-3 px-4 py-3">{summary}</div>;
  }
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
        {summary}
        <ChevronRight
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform group-open:rotate-90"
        />
      </summary>
      <ul className="flex flex-col gap-2 px-4 pb-4 pl-9 text-sm">
        {check.findings.slice(0, MAX_LISTED).map((finding) => (
          <li key={finding.key} className="flex flex-wrap gap-x-2">
            <span className="min-w-0">{finding.label}</span>
            {finding.detail ? (
              <span className="text-muted-foreground">{finding.detail}</span>
            ) : null}
          </li>
        ))}
        {count > MAX_LISTED ? (
          <li className="text-muted-foreground">
            and {(count - MAX_LISTED).toLocaleString()} more
          </li>
        ) : null}
      </ul>
    </details>
  );
};
