import { Globe, MapPin, Phone, PhoneOff } from "lucide-react";
import {
  useCreate,
  useGetIdentity,
  useGetList,
  useNotify,
  useUpdate,
} from "ra-core";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PlanCards } from "../billing/PlanCards";
import {
  CALL_LABELS,
  callVerdict,
  canCall,
  telHref,
} from "../calling/callCheck";
import { CallingSection } from "../calling/CallingSection";
import { FollowUps } from "../leads/FollowUps";
import { LeadStatusPicker } from "../leads/LeadStatusPicker";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Deal, DealNote } from "../types";
import { PriorityMark } from "./PriorityMark";
import { priorityOf } from "./priority";

const mapsUrl = (c: Company) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [c.name, c.address, c.city, c.state_abbr, c.zipcode]
      .filter(Boolean)
      .join(", "),
  )}`;

const CallAction = ({ company }: { company: Company }) => {
  const verdict = callVerdict(company);
  if (verdict === "no-number") return <span />;
  if (!canCall(company)) {
    return (
      <span
        role="img"
        aria-label={CALL_LABELS[verdict]}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-11 border-dashed text-muted-foreground",
        )}
      >
        <PhoneOff />
        Do not call
      </span>
    );
  }
  return (
    <a
      className={cn(buttonVariants(), "h-11")}
      href={telHref(company.phone_number)}
    >
      <Phone />
      Call
    </a>
  );
};

const QuickActions = ({ company }: { company: Company }) => (
  <div className="grid grid-cols-3 gap-2">
    <CallAction company={company} />
    <a
      className={cn(buttonVariants({ variant: "outline" }), "h-11")}
      href={mapsUrl(company)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MapPin />
      Map
    </a>
    {company.website ? (
      <a
        className={cn(buttonVariants({ variant: "outline" }), "h-11")}
        href={company.website}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Globe />
        Site
      </a>
    ) : (
      <span />
    )}
  </div>
);

const StageSelect = ({ deal }: { deal: Deal }) => {
  const { dealStages } = useConfigurationContext();
  const notify = useNotify();
  const [update, { isPending }] = useUpdate();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      Stage
      <select
        className="h-11 rounded-lg border border-input bg-background px-3 text-base font-normal"
        value={deal.stage}
        disabled={isPending}
        onChange={(e) =>
          update(
            "deals",
            {
              id: deal.id,
              data: { stage: e.target.value },
              previousData: deal,
            },
            {
              onSuccess: () => notify("Stage updated", { type: "info" }),
              onError: () =>
                notify("Could not update the stage. Try again.", {
                  type: "error",
                }),
            },
          )
        }
      >
        {dealStages.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  );
};

const DealNotes = ({ deal }: { deal: Deal }) => {
  const { identity } = useGetIdentity();
  const notify = useNotify();
  const [text, setText] = useState("");
  const { data: notes = [] } = useGetList<DealNote>("deal_notes", {
    pagination: { page: 1, perPage: 50 },
    sort: { field: "date", order: "DESC" },
    filter: { deal_id: deal.id },
  });
  const [create, { isPending }] = useCreate();
  const save = () => {
    const value = text.trim();
    if (!value) return;
    create(
      "deal_notes",
      {
        data: {
          deal_id: deal.id,
          text: value,
          date: new Date().toISOString(),
          sales_id: identity?.id,
        },
      },
      {
        onSuccess: () => setText(""),
        onError: () =>
          notify("Could not save the note. Try again.", { type: "error" }),
      },
    );
  };
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">Notes</h3>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="What happened? e.g. Talked to the owner, come back Friday"
        className="w-full rounded-lg border border-input bg-background p-3 text-base"
      />
      <Button
        onClick={save}
        disabled={isPending || !text.trim()}
        className="h-11"
      >
        Save note
      </Button>
      <ul className="flex flex-col gap-3">
        {notes.map((n) => (
          <li key={n.id} className="rounded-lg bg-muted p-3 text-sm">
            <div className="mb-1 text-xs text-muted-foreground">
              {new Date(n.date).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </div>
            <p className="whitespace-pre-wrap">{n.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** Everything you need at the door: call, map, lead status, follow-ups, stage, payment link and notes. */
export const CompanyDealPanel = ({ company }: { company: Company }) => {
  const { data: deals = [] } = useGetList<Deal>("deals", {
    pagination: { page: 1, perPage: 5 },
    sort: { field: "index", order: "ASC" },
    filter: { company_id: company.id, "archived_at@is": null },
  });
  const deal = deals[0];
  return (
    <div className="mb-6 flex flex-col gap-5">
      <PriorityMark priority={priorityOf(company)} />
      <QuickActions company={company} />
      <LeadStatusPicker company={company} />
      <CallingSection company={company} />
      <FollowUps company={company} />
      {deal ? (
        <>
          <StageSelect deal={deal} />
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">Send a payment link</h3>
            <PlanCards dealId={deal.id} />
          </section>
          <DealNotes deal={deal} />
        </>
      ) : null}
    </div>
  );
};
