import type { Identifier } from "ra-core";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { SendPanel, type SendPanelProps } from "./SendPanel";

export type SendDialogProps = Omit<SendPanelProps, "enabled"> & {
  open: boolean;
  onClose: () => void;
  /** When set, the link is for this deal and the business picker is hidden. */
  dealId?: Identifier;
  title: string;
  description: string;
};

/** Sends a link to a customer by text, email, share sheet or copy, tied to a deal when one is chosen. */
export const SendDialog = ({
  open,
  onClose,
  title,
  description,
  ...panel
}: SendDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <SendPanel enabled={open} {...panel} />
    </DialogContent>
  </Dialog>
);
