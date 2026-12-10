import { ChevronRight, Search, UserPlus } from "lucide-react";
import type { Identifier } from "ra-core";
import { useState } from "react";
import { Input } from "@/components/ui/input";

import { useStageLabel } from "../mobile/StageLabel";
import {
  agoLabel,
  demoSummary,
  type SendBoard,
  type SendBusiness,
} from "./sendBoard";

/** How many of the other businesses to list before a search narrows them. */
const OTHERS_SHOWN = 8;

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();

const matches = (business: SendBusiness, query: string) => {
  const haystack = fold(`${business.company.name} ${business.company.city}`);
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
};

const Row = ({
  name,
  detail,
  onPick,
}: {
  name: string;
  detail: string;
  onPick: () => void;
}) => (
  <li>
    <button
      type="button"
      onClick={onPick}
      className="flex min-h-14 w-full cursor-pointer items-center gap-3 py-2.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block font-medium">{name}</span>
        <span className="line-clamp-2 block text-sm text-muted-foreground">
          {detail}
        </span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </button>
  </li>
);

const Section = ({
  title,
  businesses,
  detailOf,
  onPick,
}: {
  title: string;
  businesses: SendBusiness[];
  detailOf: (business: SendBusiness) => string;
  onPick: (companyId: Identifier) => void;
}) =>
  businesses.length === 0 ? null : (
    <section className="flex flex-col">
      <h3 className="flex items-baseline gap-2 text-sm font-semibold">
        {title}
        <span className="font-normal text-muted-foreground tabular-nums">
          {businesses.length}
        </span>
      </h3>
      <ul className="divide-y divide-border">
        {businesses.map((business) => (
          <Row
            key={business.company.id}
            name={business.company.name}
            detail={detailOf(business)}
            onPick={() => onPick(business.company.id)}
          />
        ))}
      </ul>
    </section>
  );

/** Step one of sending: tap the business. The ones with a demo waiting come first. */
export const SendPicker = ({
  board,
  onPick,
  onPickNobody,
}: {
  board: SendBoard;
  onPick: (companyId: Identifier) => void;
  onPickNobody: () => void;
}) => {
  const [query, setQuery] = useState("");
  const stageLabel = useStageLabel();

  const searching = query.trim() !== "";

  // Search results mix every kind of business, so each row says where it
  // stands; the sections already say it in their heading.
  const detailOf = (business: SendBusiness) => {
    if (business.status === "ready")
      return searching
        ? `Demo ready · ${demoSummary(business)}`
        : demoSummary(business);
    if (business.status === "waiting") {
      const sent = business.sentAt
        ? `Sent ${agoLabel(business.sentAt)}`
        : "Sent";
      return searching ? `${sent} · not paid` : sent;
    }
    if (business.status === "paid" && business.paidAt)
      return `Paid ${agoLabel(business.paidAt)}`;
    return [
      business.deal ? stageLabel(business.deal.stage) : "Not in the pipeline",
      business.company.city,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  const found = searching
    ? [...board.ready, ...board.waiting, ...board.others, ...board.paid].filter(
        (business) => matches(business, query),
      )
    : [];

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Search businesses"
          placeholder="Search businesses"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 pl-9 text-base"
        />
      </div>
      {searching ? (
        found.length > 0 ? (
          <Section
            title="Results"
            businesses={found}
            detailOf={detailOf}
            onPick={onPick}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            No business matches "{query.trim()}".
          </p>
        )
      ) : (
        <>
          <Section
            title="Demo ready, not sent"
            businesses={board.ready}
            detailOf={detailOf}
            onPick={onPick}
          />
          <Section
            title="Sent, waiting to pay"
            businesses={board.waiting}
            detailOf={detailOf}
            onPick={onPick}
          />
          <Section
            title="Other businesses"
            businesses={board.others.slice(0, OTHERS_SHOWN)}
            detailOf={detailOf}
            onPick={onPick}
          />
          {board.others.length > OTHERS_SHOWN ? (
            <p className="-mt-3 text-sm text-muted-foreground">
              Search to find the other {board.others.length - OTHERS_SHOWN}{" "}
              businesses.
            </p>
          ) : null}
        </>
      )}
      <button
        type="button"
        onClick={onPickNobody}
        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border px-3 text-left text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserPlus className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">Someone not on the list</span>
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
