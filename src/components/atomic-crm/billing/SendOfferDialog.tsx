import type { Identifier } from "ra-core";

import { offerLinkFor, offerMessage } from "./billingUtils";
import { SendDialog } from "./SendDialog";

/** Sends the offer page: every plan and way to pay, for the customer to pick from and sign by paying. */
export const SendOfferDialog = ({
  open,
  onClose,
  dealId,
}: {
  open: boolean;
  onClose: () => void;
  dealId?: Identifier;
}) => (
  <SendDialog
    open={open}
    onClose={onClose}
    dealId={dealId}
    title="Send all plans"
    description="One page with every plan and way to pay. They pick one, read the terms, and sign by paying."
    linkFor={offerLinkFor}
    messageFor={offerMessage}
    missing="The offer page is not available."
    shareTitle="Your website plans"
    openLabel="Open the page"
  />
);
