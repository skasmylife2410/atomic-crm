import type { Identifier } from "ra-core";

import {
  offerLinkFor,
  offerMessage,
  PRICE_LISTS,
  type PriceListId,
} from "./billingUtils";
import { offerEmail } from "./offerEmails";
import { SendDialog } from "./SendDialog";

/** Sends the offer page: every plan and way to pay, for the customer to pick from and sign by paying. */
export const SendOfferDialog = ({
  open,
  onClose,
  dealId,
  list = "main",
}: {
  open: boolean;
  onClose: () => void;
  dealId?: Identifier;
  list?: PriceListId;
}) => (
  <SendDialog
    open={open}
    onClose={onClose}
    dealId={dealId}
    title={
      list === "main"
        ? "Send all plans"
        : `Send all ${PRICE_LISTS.find((l) => l.id === list)?.label} plans`
    }
    description="One page with every plan and way to pay. They pick one, read the terms, and sign by paying."
    linkFor={(deal, dealName) => offerLinkFor(deal, dealName, list)}
    messageFor={(link, dealName) => offerMessage(link, dealName, list)}
    emailFor={(link, dealName) => offerEmail(link, dealName, list)}
    missing="The offer page is not available."
    shareTitle="Your website plans"
    openLabel="Open the page"
  />
);
