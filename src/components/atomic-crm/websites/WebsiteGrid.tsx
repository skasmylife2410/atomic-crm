import { useListContext } from "ra-core";

import type { Website } from "../types";
import { WebsiteCard } from "./WebsiteCard";

export const WebsiteGrid = ({ canEdit }: { canEdit: boolean }) => {
  const { data, isPending } = useListContext<Website>();
  if (isPending) return null;
  if (!data?.length) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No websites yet. Every site you build, samples included, shows up here.
      </p>
    );
  }
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {data.map((website) => (
        <WebsiteCard key={website.id} website={website} canEdit={canEdit} />
      ))}
    </div>
  );
};
