import { useGetList, useGetOne, useNotify } from "ra-core";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { priceListOf, type PriceListId } from "../billing/billingUtils";
import { defaultRecipient } from "../billing/defaultRecipient";
import type { BillingPlan } from "../billing/types";
import { canCall } from "../calling/callCheck";
import { useStageLabel } from "../mobile/StageLabel";
import type { Contact } from "../types";
import { SendActions } from "./SendActions";
import type { SendBusiness } from "./sendBoard";
import { SendChoices } from "./SendChoices";
import { buildSendPackage, type SendWhat } from "./sendPackage";
import { useEnsureDeal, useRecordSend } from "./useSendActions";

const PLAN_QUERY = {
  pagination: { page: 1, perPage: 50 },
  sort: { field: "sort", order: "ASC" as const },
  filter: { active: true },
};

const sameId = (a: unknown, b: unknown) =>
  a != null && b != null && String(a) === String(b);

/** Step two of sending: check what goes out and at which prices, read the message, send it. */
export const SendCompose = ({
  business,
  websiteId,
  planId,
  onDone,
}: {
  /** Left out for someone who is not in the CRM: nothing is saved then. */
  business?: SendBusiness;
  /** The demo to start on, when the screen was opened from one. */
  websiteId?: string | number;
  /** The plan to start on, when the screen was opened from one. */
  planId?: string | number;
  onDone: () => void;
}) => {
  const notify = useNotify();
  const stageLabel = useStageLabel();
  const emailId = useId();
  const nameId = useId();
  const company = business?.company;
  const demos = business?.demos ?? [];

  const { data: plans = [] } = useGetList<BillingPlan>(
    "billing_plans",
    PLAN_QUERY,
  );
  const startPlan = plans.find((plan) => sameId(plan.id, planId));

  const [whatPicked, setWhat] = useState<SendWhat | null>(null);
  const [listPicked, setList] = useState<PriceListId | null>(null);
  const [demoPicked, setDemo] = useState<string | null>(null);
  const [planPicked, setPlan] = useState<string | null>(null);
  const [typedName, setTypedName] = useState("");
  const [typedEmail, setTypedEmail] = useState<string | null>(null);

  const wanted: SendWhat =
    whatPicked ?? (planId != null ? "plan" : demos.length ? "demo" : "plans");
  const what: SendWhat =
    wanted === "demo" && demos.length === 0 ? "plans" : wanted;
  const list: PriceListId =
    listPicked ??
    (startPlan
      ? priceListOf(startPlan)
      : /colombia/i.test(company?.country ?? "")
        ? "co"
        : "main");
  const sendable = plans.filter(
    (plan) => priceListOf(plan) === list && plan.payment_link_url,
  );
  const plan =
    sendable.find((p) => sameId(p.id, planPicked ?? planId)) ?? sendable[0];
  const demo =
    demos.find((site) => sameId(site.id, demoPicked ?? websiteId)) ?? demos[0];

  const ensured = useEnsureDeal(company, business?.deal);
  const deal = ensured.deal;
  const name = company?.name ?? typedName.trim();
  const pkg = ensured.isPending
    ? null
    : buildSendPackage({
        what,
        list,
        demo,
        plan,
        dealId: deal?.id,
        business: name,
      });

  const contactId = deal?.contact_ids?.[0];
  const { data: contact } = useGetOne<Contact>(
    "contacts",
    { id: contactId ?? "" },
    { enabled: contactId != null && !company?.email },
  );
  const recipient = defaultRecipient(company, contact);
  const email = typedEmail ?? recipient.email;
  const listedPhone = (company?.phone_number ?? "").trim();
  const phone = company && canCall(company) ? listedPhone : "";

  const { record, undo, sentStageLabel } = useRecordSend();
  const saved = record.data;
  const onSent = (kind: "text" | "email") => {
    if (!company || !pkg) return;
    record.mutate({ company, deal, kind, note: pkg.note });
  };
  const takeBack = () => {
    if (!saved) return;
    undo.mutate(saved, {
      onSuccess: () => record.reset(),
      onError: () =>
        notify("Could not undo. Change the stage on the business page.", {
          type: "error",
        }),
    });
  };

  return (
    <>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        {company ? (
          <p className="text-sm text-muted-foreground">
            {[
              deal ? stageLabel(deal.stage) : null,
              company.city,
              listedPhone || "No number on file",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={nameId} className="text-sm font-semibold">
              Business name (optional)
            </label>
            <Input
              id={nameId}
              value={typedName}
              onChange={(event) => setTypedName(event.target.value)}
              placeholder="Goes on the plans and in the message"
              className="h-11 text-base"
            />
            <p className="text-sm text-muted-foreground">
              Nothing is saved for someone who is not on the list.
            </p>
          </div>
        )}
        {ensured.isError ? (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-lg border border-destructive p-3 text-sm"
          >
            <p>
              Could not add {name} to the pipeline, so a payment would not be
              linked to this business.
            </p>
            <Button
              variant="outline"
              className="self-start"
              onClick={ensured.retry}
            >
              Try again
            </Button>
          </div>
        ) : null}
        <SendChoices
          what={what}
          onWhat={setWhat}
          list={list}
          onList={setList}
          demos={demos}
          demoId={demo?.id}
          onDemo={setDemo}
          businessName={company?.name}
          plans={sendable}
          planId={plan?.id}
          onPlan={setPlan}
        />
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Message</h3>
          {pkg ? (
            <>
              <p className="rounded-lg bg-muted p-3 text-sm break-words whitespace-pre-wrap">
                {pkg.message.replace(pkg.link, "").trim()}
              </p>
              <a
                href={pkg.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open the link they get"
                className="text-xs break-all text-primary underline underline-offset-2"
              >
                {pkg.link}
              </a>
            </>
          ) : (
            <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
              {ensured.isPending
                ? `Adding ${name} to the pipeline…`
                : "Pick a plan to get its link."}
            </p>
          )}
          {company && listedPhone && !phone ? (
            <p className="text-sm text-muted-foreground">
              The number on file is marked Do not call, so the text opens
              without a number.
            </p>
          ) : null}
        </section>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="text-sm font-semibold">
            Email to
          </label>
          <Input
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="name@business.com"
            value={email}
            onChange={(event) => setTypedEmail(event.target.value)}
            className="h-11 text-base"
          />
          {recipient.optedOut ? (
            <span className="text-sm text-muted-foreground">
              This business asked not to get emails.
            </span>
          ) : !recipient.email && typedEmail == null ? (
            <span className="text-sm text-muted-foreground">
              No email on file. Type one to send it.
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {record.isError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span>Could not save that this was sent.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                record.variables && record.mutate(record.variables)
              }
            >
              Try again
            </Button>
          </div>
        ) : saved ? (
          <div
            role="status"
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="min-w-0">
              Saved on the timeline.
              {saved.previousStage && sentStageLabel
                ? ` ${name} is now in ${sentStageLabel}.`
                : ""}
            </span>
            <span className="flex shrink-0 gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={undo.isPending}
                onClick={takeBack}
              >
                Undo
              </Button>
              <Button variant="outline" size="sm" onClick={onDone}>
                Done
              </Button>
            </span>
          </div>
        ) : null}
        <SendActions
          pkg={pkg}
          phone={phone}
          email={email}
          shareTitle={name ? `${name} website` : "Your website"}
          onSent={onSent}
        />
      </div>
    </>
  );
};
