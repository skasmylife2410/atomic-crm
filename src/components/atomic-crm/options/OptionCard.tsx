import { ExternalLink, Hammer, PencilRuler, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import {
  OPTION_ORIGINS,
  optionImageUrl,
  type DesignOption,
  type OptionOrigin,
} from "./optionCatalog";

const ORIGIN_ICONS = { ours: Hammer, real: Store, concept: PencilRuler };

const OPEN_LABELS = {
  ours: "Open site",
  real: "Open site",
  concept: "Open on Dribbble",
};

export const OriginLabel = ({ origin }: { origin: OptionOrigin }) => {
  const Icon = ORIGIN_ICONS[origin];
  const label = OPTION_ORIGINS.find(({ id }) => id === origin)?.label;
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
};

export const OptionCard = ({ option }: { option: DesignOption }) => (
  <Card className="gap-0 overflow-hidden p-0">
    {/* The picture opens the design too; the button below is the one in tab order. */}
    <a
      href={option.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={-1}
      aria-hidden="true"
      className="block border-b bg-muted"
    >
      {option.origin === "ours" ? (
        // Our sites are shot at phone size (390 x 720), shown as a phone.
        <div className="flex justify-center p-3">
          <img
            src={optionImageUrl(option.image)}
            alt=""
            loading="lazy"
            width={390}
            height={720}
            className="block aspect-[13/24] w-full max-w-46 rounded-md border bg-background object-cover object-top"
          />
        </div>
      ) : (
        <img
          src={optionImageUrl(option.image)}
          alt=""
          loading="lazy"
          width={720}
          height={540}
          className="block aspect-[4/3] w-full object-cover object-top"
        />
      )}
    </a>
    <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
        <OriginLabel origin={option.origin} />
        {option.isTopPick ? (
          <span className="rounded-full border border-foreground px-2 py-0.5 font-medium">
            Top pick
          </span>
        ) : null}
      </div>
      <h3 className="font-medium leading-snug">{option.name}</h3>
      <p className="text-xs text-muted-foreground">
        {option.creditUrl ? (
          <a
            href={option.creditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            {option.credit}
          </a>
        ) : (
          option.credit
        )}
      </p>
      <p className="text-sm text-muted-foreground">{option.note}</p>
      <div className="mt-auto pt-2">
        <a
          href={option.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ size: "sm" }), "w-full")}
        >
          <ExternalLink />
          {OPEN_LABELS[option.origin]}
          <span className="sr-only">: {option.name}</span>
        </a>
      </div>
    </div>
  </Card>
);
