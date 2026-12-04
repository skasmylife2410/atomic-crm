import { Folder } from "lucide-react";
import { cn } from "@/lib/utils";

import {
  groupOptionsByOrigin,
  optionsInCategory,
  type OptionCategory,
} from "./optionCatalog";
import { OptionCard } from "./OptionCard";

// Sites we built show as phone screenshots, so they get narrower columns.
const GRIDS = {
  ours: "grid gap-3 grid-cols-2 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4",
  real: "grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  concept:
    "grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

/** One folder's designs: ours first, then real businesses, then concepts. */
export const OptionCategoryView = ({
  category,
}: {
  category: OptionCategory;
}) => {
  const groups = groupOptionsByOrigin(optionsInCategory(category.id));
  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
        <Folder className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-medium">
          No designs for {category.name.toLowerCase()} yet
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Real sites, concepts and sites we build for this kind of business will
          be kept here.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-10">
      {groups.map(({ origin, options }) => {
        const headingId = `options-${origin.id}`;
        return (
          <section
            key={origin.id}
            aria-labelledby={headingId}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-col gap-0.5 border-b pb-2">
              <div className="flex items-baseline gap-3">
                <h2 id={headingId} className="text-base font-semibold">
                  {origin.name}
                </h2>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {options.length}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{origin.hint}</p>
            </div>
            <div className={cn(GRIDS[origin.id])}>
              {options.map((option) => (
                <OptionCard key={option.id} option={option} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
