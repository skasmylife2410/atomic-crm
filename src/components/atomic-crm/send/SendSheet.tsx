import { ChevronLeft } from "lucide-react";
import type { Identifier } from "ra-core";
import { useState, type ComponentType, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";

import { FormDrawer } from "../misc/FormDrawer";
import { SendCompose } from "./SendCompose";
import { SendPicker } from "./SendPicker";
import { useSendBoard } from "./useSendBoard";

/** Where the Send screen starts: nothing picked, a business, one of its demos, or a plan. */
export type SendTarget = {
  companyId?: Identifier;
  websiteId?: Identifier;
  planId?: Identifier;
};

type TitleProps = { className?: string; children: ReactNode };

const NOBODY = "nobody";

const SendFlow = ({
  target,
  onClose,
  Title,
}: {
  target: SendTarget;
  onClose: () => void;
  Title: ComponentType<TitleProps>;
}) => {
  const board = useSendBoard();
  const [picked, setPicked] = useState<Identifier | null>(
    target.companyId ?? null,
  );
  const business =
    picked != null && picked !== NOBODY
      ? board.byCompany.get(picked)
      : undefined;
  const isComposing = picked === NOBODY || business != null;

  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-1 border-b border-border pr-13 pl-2">
        {isComposing ? (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => setPicked(null)}
          >
            <ChevronLeft className="size-5" />
            <span className="sr-only">Change business</span>
          </Button>
        ) : null}
        <Title
          className={
            isComposing
              ? "min-w-0 flex-1 truncate text-xl font-semibold"
              : "min-w-0 flex-1 truncate pl-2 text-xl font-semibold"
          }
        >
          {business
            ? `Send to ${business.company.name}`
            : picked === NOBODY
              ? "Send plans"
              : "Send a website"}
        </Title>
      </div>
      {isComposing ? (
        <SendCompose
          key={String(picked)}
          business={business}
          websiteId={target.websiteId}
          planId={target.planId}
          onDone={onClose}
        />
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          {board.isPending ? (
            <p className="text-sm text-muted-foreground">Loading businesses…</p>
          ) : (
            <SendPicker
              board={board}
              onPick={setPicked}
              onPickNobody={() => setPicked(NOBODY)}
            />
          )}
        </div>
      )}
    </>
  );
};

/**
 * The one place a website or a plan is sent from: tap the business, check what
 * goes out, send. Sending is saved on the business and moves its card.
 * A full-screen drawer on the phone, a dialog on the desktop.
 */
export const SendSheet = ({
  target,
  onClose,
}: {
  /** Null keeps it closed. */
  target: SendTarget | null;
  onClose: () => void;
}) => {
  const isMobile = useIsMobile();
  const open = target !== null;
  const onOpenChange = (next: boolean) => {
    if (!next) onClose();
  };
  if (isMobile) {
    return (
      <FormDrawer open={open} onOpenChange={onOpenChange}>
        {target ? (
          <SendFlow target={target} onClose={onClose} Title={DrawerTitle} />
        ) : null}
      </FormDrawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[min(88vh,800px)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
        aria-describedby={undefined}
      >
        {target ? (
          <SendFlow target={target} onClose={onClose} Title={DialogTitle} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
