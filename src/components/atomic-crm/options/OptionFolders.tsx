import { ChevronRight, Folder } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

import {
  designsLabel,
  OPTION_CATEGORIES,
  optionImageUrl,
  optionsInCategory,
  originSummary,
  type OptionCategory,
} from "./optionCatalog";

const folderPath = (category: OptionCategory) => `/options/${category.id}`;

// Screenshots to show on a folder, top picks first.
const folderThumbs = (category: OptionCategory, count: number) =>
  optionsInCategory(category.id)
    .sort((a, b) => Number(!!b.isTopPick) - Number(!!a.isTopPick))
    .slice(0, count)
    .map((option) => optionImageUrl(option.image));

const folderDetail = (category: OptionCategory) => {
  const options = optionsInCategory(category.id);
  return options.length > 0
    ? `${designsLabel(options.length)}: ${originSummary(options)}`
    : "Empty";
};

/** Desktop: one card per folder, with a peek at its designs. */
export const OptionFolderGrid = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {OPTION_CATEGORIES.map((category) => {
      const thumbs = folderThumbs(category, 3);
      return (
        <Link
          key={category.id}
          to={folderPath(category)}
          className="group flex flex-col overflow-hidden rounded-xl border bg-card outline-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <div className="grid aspect-[16/9] grid-cols-3 grid-rows-2 gap-px border-b bg-border">
            {thumbs.length > 0 ? (
              thumbs.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  loading="lazy"
                  className={cn(
                    "size-full bg-muted object-cover object-top",
                    index === 0 ? "col-span-2 row-span-2" : null,
                  )}
                />
              ))
            ) : (
              <div className="col-span-3 row-span-2 flex items-center justify-center bg-muted text-muted-foreground">
                <Folder className="size-8" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <h2 className="font-medium">{category.name}</h2>
              <p className="text-sm text-muted-foreground">
                {folderDetail(category)}
              </p>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </div>
        </Link>
      );
    })}
  </div>
);

/** Phone: a list of folders, like the More menu. */
export const OptionFolderList = () => (
  <ul className="divide-y divide-border rounded-xl border border-border">
    {OPTION_CATEGORIES.map((category) => {
      const [thumb] = folderThumbs(category, 1);
      return (
        <li key={category.id}>
          <Link
            to={folderPath(category)}
            className="flex items-center gap-3 px-3 py-3"
          >
            {thumb ? (
              <img
                src={thumb}
                alt=""
                className="size-12 shrink-0 rounded-md border object-cover object-top"
              />
            ) : (
              <span className="flex size-12 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                <Folder className="size-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="font-medium">{category.name}</h2>
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {folderDetail(category)}
              </p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </li>
      );
    })}
  </ul>
);
