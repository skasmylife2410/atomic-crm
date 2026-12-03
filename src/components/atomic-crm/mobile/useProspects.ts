import { useGetList, type Identifier } from "ra-core";
import { useMemo } from "react";

import type { Company, Deal } from "../types";
import { byPriorityThenName } from "./priority";

const ALL = { page: 1, perPage: 1000 };

/** Companies with their (first, non-archived) deal, for the phone screens. */
export const useProspects = () => {
  const companies = useGetList<Company>("companies", {
    pagination: ALL,
    sort: { field: "name", order: "ASC" },
  });
  const deals = useGetList<Deal>("deals", {
    pagination: ALL,
    sort: { field: "index", order: "ASC" },
    filter: { "archived_at@is": null },
  });

  const dealByCompany = useMemo(() => {
    const map = new Map<Identifier, Deal>();
    for (const deal of deals.data ?? []) {
      if (!map.has(deal.company_id)) map.set(deal.company_id, deal);
    }
    return map;
  }, [deals.data]);

  const sorted = useMemo(
    () => [...(companies.data ?? [])].sort(byPriorityThenName),
    [companies.data],
  );

  return {
    companies: sorted,
    deals: deals.data ?? [],
    dealByCompany,
    isPending: companies.isPending || deals.isPending,
  };
};
