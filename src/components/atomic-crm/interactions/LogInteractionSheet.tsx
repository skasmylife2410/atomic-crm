import { useQueryClient } from "@tanstack/react-query";
import { useCreate, useGetIdentity, useNotify } from "ra-core";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import { FormDrawer } from "../misc/FormDrawer";
import type { Company, InteractionKind } from "../types";
import { KINDS, OUTCOMES, kindOption } from "./interactionKinds";

const CHIP =
  "rounded-full border px-3 py-1.5 text-sm font-medium aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background";

interface LogInteractionSheetProps {
  company: Pick<Company, "id" | "name">;
  /** The kind to start on; null keeps the sheet closed. */
  kind: InteractionKind | null;
  onClose: () => void;
}

/**
 * One tap after a call, text, email or visit: what it was, how it went, and an
 * optional note. Full-screen drawer on the phone, dialog on the desktop.
 */
export const LogInteractionSheet = ({
  company,
  kind,
  onClose,
}: LogInteractionSheetProps) => {
  const isMobile = useIsMobile();
  const open = kind !== null;
  const title = `Log with ${company.name}`;
  if (isMobile) {
    return (
      <FormDrawer open={open} onOpenChange={(next) => !next && onClose()}>
        <div className="box-content flex h-14 shrink-0 items-center border-b pl-4 pr-13">
          <DrawerTitle className="min-w-0 flex-1 truncate text-xl font-semibold">
            {title}
          </DrawerTitle>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {kind ? (
            <LogInteractionForm
              company={company}
              initialKind={kind}
              onDone={onClose}
            />
          ) : null}
        </div>
      </FormDrawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            It goes on the business timeline so the team sees it.
          </DialogDescription>
        </DialogHeader>
        {kind ? (
          <LogInteractionForm
            company={company}
            initialKind={kind}
            onDone={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

const LogInteractionForm = ({
  company,
  initialKind,
  onDone,
}: {
  company: Pick<Company, "id" | "name">;
  initialKind: InteractionKind;
  onDone: () => void;
}) => {
  const { identity } = useGetIdentity();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [create, { isPending }] = useCreate();
  const [kind, setKind] = useState<InteractionKind>(initialKind);
  const [outcome, setOutcome] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    setKind(initialKind);
    setOutcome(null);
  }, [initialKind]);

  const option = kindOption(kind);

  const save = () => {
    create(
      "interactions",
      {
        data: {
          company_id: company.id,
          sales_id: identity?.id,
          kind,
          outcome,
          note: note.trim() || null,
          date: new Date().toISOString(),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["activity_log"] });
          notify(`${option.label} logged`, { type: "info" });
          setNote("");
          setOutcome(null);
          onDone();
        },
        onError: () =>
          notify("Could not save it. Try again.", { type: "error" }),
      },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">What was it?</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              aria-pressed={kind === k.value}
              onClick={() => {
                setKind(k.value);
                setOutcome(null);
              }}
              className={cn(CHIP, "inline-flex items-center gap-1.5")}
            >
              <k.Icon className="size-3.5" />
              {k.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{option.question}</legend>
        <div className="flex flex-wrap gap-2">
          {OUTCOMES[kind].map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={outcome === o.value}
              onClick={() => setOutcome(outcome === o.value ? null : o.value)}
              className={CHIP}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Note
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Anything worth remembering, e.g. ask for Maria, back Friday"
          className="w-full rounded-lg border border-input bg-background p-3 text-base font-normal"
        />
      </label>
      <Button onClick={save} disabled={isPending} className="h-12">
        Save
      </Button>
    </div>
  );
};
