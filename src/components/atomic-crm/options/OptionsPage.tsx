import { ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { MobileBackButton } from "../misc/MobileBackButton";
import {
  designsLabel,
  findOptionCategory,
  optionsInCategory,
  originSummary,
  type OptionCategory,
} from "./optionCatalog";
import { OptionCategoryView } from "./OptionCategoryView";
import { OptionFolderGrid, OptionFolderList } from "./OptionFolders";
import { WebsiteTabs } from "../websites/WebsiteTabs";

const INTRO =
  "Website ideas by type of business. Our own work, real sites and concept mockups are kept apart.";

const categorySummary = (category: OptionCategory) => {
  const options = optionsInCategory(category.id);
  return options.length > 0
    ? `${designsLabel(options.length)}: ${originSummary(options)}`
    : null;
};

export const OptionsPage = () => {
  const category = findOptionCategory(useParams().category);
  return (
    <div className="mt-4 mb-12 flex flex-col gap-6">
      {category ? (
        <>
          <div className="flex flex-col gap-1">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1 text-sm text-muted-foreground"
            >
              <Link
                to={OptionsPage.path}
                className="underline-offset-2 hover:text-foreground hover:underline"
              >
                Ideas
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </nav>
            <h1 className="text-2xl font-semibold tracking-tight">
              {category.name}
            </h1>
            <p className="min-h-5 text-sm text-muted-foreground">
              {categorySummary(category)}
            </p>
          </div>
          <OptionCategoryView category={category} />
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold tracking-tight">Websites</h1>
          <WebsiteTabs active="ideas" />
          <p className="text-sm text-muted-foreground">{INTRO}</p>
          <OptionFolderGrid />
        </>
      )}
    </div>
  );
};

OptionsPage.path = "/options";

export const OptionsPageMobile = () => {
  const category = findOptionCategory(useParams().category);
  return (
    <>
      <MobileHeader>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {category ? <MobileBackButton to={OptionsPage.path} /> : null}
          <h1 className="min-w-0 truncate text-xl font-semibold">
            {category ? category.name : "Websites"}
          </h1>
        </div>
      </MobileHeader>
      <MobileContent>
        <div className="flex flex-col gap-4">
          {category ? null : <WebsiteTabs active="ideas" />}
          <p className="text-sm text-muted-foreground">
            {category ? categorySummary(category) : INTRO}
          </p>
          {category ? (
            <OptionCategoryView category={category} />
          ) : (
            <OptionFolderList />
          )}
        </div>
      </MobileContent>
    </>
  );
};

OptionsPageMobile.path = OptionsPage.path;
