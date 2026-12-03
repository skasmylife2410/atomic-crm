import { useGetList } from "ra-core";

import type { Company, Contact, Deal, Sale, Task, Website } from "../../types";

// The tools read whole tables to check them; past this many rows they say
// they only looked at part of it.
export const RECORD_LIMIT = 1000;
const ALL = { pagination: { page: 1, perPage: RECORD_LIMIT } };

/** The records the overview and health checks read, shared through the query cache. */
export const useWorkspaceRecords = () => {
  const contacts = useGetList<Contact>("contacts", ALL);
  const companies = useGetList<Company>("companies", ALL);
  const deals = useGetList<Deal>("deals", ALL);
  const tasks = useGetList<Task>("tasks", ALL);
  const websites = useGetList<Website>("websites", ALL);
  const sales = useGetList<Sale>("sales", ALL);
  const all = [contacts, companies, deals, tasks, websites, sales];
  return {
    contacts: contacts.data ?? [],
    companies: companies.data ?? [],
    deals: deals.data ?? [],
    tasks: tasks.data ?? [],
    websites: websites.data ?? [],
    sales: sales.data ?? [],
    totals: {
      contacts: contacts.total ?? 0,
      companies: companies.total ?? 0,
    },
    isPending: all.some((query) => query.isPending),
    error: all.find((query) => query.error)?.error ?? null,
    isPartial: all.some((query) => (query.total ?? 0) > RECORD_LIMIT),
  };
};
