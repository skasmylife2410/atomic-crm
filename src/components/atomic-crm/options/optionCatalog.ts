import { NAILS_BEAUTY_OPTIONS } from "./nailsBeautyOptions";

/**
 * Design options: website ideas to show a business owner, sorted into folders
 * by the kind of business. The folders follow the sectors of the businesses in
 * the CRM; nail salons and beauty salons share one folder.
 */
export const OPTION_CATEGORIES = [
  { id: "nails-beauty", name: "Nails & Beauty" },
  { id: "restaurants", name: "Restaurants" },
  { id: "auto", name: "Auto" },
  { id: "barbershops", name: "Barbershops" },
  { id: "bakeries", name: "Bakeries" },
  { id: "landscaping", name: "Landscaping" },
] as const;

export type OptionCategory = (typeof OPTION_CATEGORIES)[number];
export type OptionCategoryId = OptionCategory["id"];

// Where a design comes from. Kept apart on screen, because real sites and
// concept mockups look very different once you build them.
export const OPTION_ORIGINS = [
  {
    id: "ours",
    name: "Made by us",
    label: "Made by us",
    hint: "Sites we built for clients.",
  },
  {
    id: "real",
    name: "Real businesses",
    label: "Real business",
    hint: "Live sites of real businesses, featured on Awwwards.",
  },
  {
    id: "concept",
    name: "Concepts",
    label: "Concept",
    hint: "Mockups posted on Dribbble. Not real businesses.",
  },
] as const;

export type OptionOrigin = (typeof OPTION_ORIGINS)[number]["id"];

export type DesignOption = {
  id: string;
  name: string;
  category: OptionCategoryId;
  origin: OptionOrigin;
  url: string;
  // Screenshot file in public/img/options: phone size for our sites, desktop otherwise.
  image: string;
  // Who made it: the Awwwards listing for a real site, the designer for a concept.
  credit: string;
  creditUrl?: string;
  // What to take from it.
  note: string;
  isTopPick?: boolean;
};

export const DESIGN_OPTIONS: DesignOption[] = [...NAILS_BEAUTY_OPTIONS];

export const findOptionCategory = (id: string | undefined) =>
  OPTION_CATEGORIES.find((category) => category.id === id);

export const optionsInCategory = (
  categoryId: OptionCategoryId,
  options: DesignOption[] = DESIGN_OPTIONS,
) => options.filter((option) => option.category === categoryId);

/** Groups options by origin in display order, top picks first in each group. */
export const groupOptionsByOrigin = (options: DesignOption[]) =>
  OPTION_ORIGINS.map((origin) => ({
    origin,
    options: options
      .filter((option) => option.origin === origin.id)
      .sort((a, b) => Number(!!b.isTopPick) - Number(!!a.isTopPick)),
  })).filter((group) => group.options.length > 0);

export const designsLabel = (count: number) =>
  `${count} ${count === 1 ? "design" : "designs"}`;

/** "4 made by us, 12 real, 12 concepts": how a folder's designs split up. */
export const originSummary = (options: DesignOption[]) =>
  groupOptionsByOrigin(options)
    .map(({ origin, options: group }) => {
      const count = group.length;
      if (origin.id === "ours") return `${count} made by us`;
      if (origin.id === "real") return `${count} real`;
      return `${count} ${count === 1 ? "concept" : "concepts"}`;
    })
    .join(", ");

export const optionImageUrl = (image: string) =>
  `${import.meta.env.BASE_URL}img/options/${image}`;
