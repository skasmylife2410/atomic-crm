import { useDataProvider, useListContext } from "ra-core";

import type { Company } from "../types";

// Past this, the list is too broad to act on in one go.
export const MAX_LISTED = 1000;

/** Every business matching the desktop list's current filters, all pages at once. */
export const useListedCompanies = () => {
  const { filterValues, total, sort } = useListContext<Company>();
  const dataProvider = useDataProvider();
  const count = total ?? 0;
  const fetchAll = async () => {
    const { data } = await dataProvider.getList<Company>("companies", {
      filter: filterValues,
      pagination: { page: 1, perPage: MAX_LISTED },
      sort,
    });
    return data;
  };
  return { count, fetchAll, isTooMany: count > MAX_LISTED };
};
