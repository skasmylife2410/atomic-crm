import { useQueryClient } from "@tanstack/react-query";
import { useDataProvider, type Identifier } from "ra-core";
import { useEffect, useRef } from "react";

import type { Website } from "../types";

/**
 * Gives a short link to every listed website that has none yet, one at a
 * time, then refreshes the list. Sites added before short links existed get
 * theirs the first time the list opens.
 */
export const useShortLinks = (websites?: Website[]) => {
  const dataProvider = useDataProvider();
  const queryClient = useQueryClient();
  const started = useRef(new Set<Identifier>());

  useEffect(() => {
    const missing = (websites ?? []).filter(
      (site) => !site.short_url && !started.current.has(site.id),
    );
    if (missing.length === 0) return;
    for (const site of missing) started.current.add(site.id);

    (async () => {
      for (const site of missing) {
        try {
          // The provider fills short_url in while saving, since it is empty.
          await dataProvider.update("websites", {
            id: site.id,
            data: {},
            previousData: site,
          });
        } catch (error) {
          console.error("Could not give the website a short link", error);
        }
      }
      queryClient.invalidateQueries({ queryKey: ["websites"] });
    })();
  }, [websites, dataProvider, queryClient]);
};
