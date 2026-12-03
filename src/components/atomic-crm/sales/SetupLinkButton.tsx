import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";
import { useDataProvider, useNotify, type Identifier } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import type { CrmDataProvider } from "../providers/types";
import { InviteLinkCard } from "./InviteLinkCard";
import { inviteLinkFor } from "./inviteLink";

/** Makes a new one-time link a user can open to set their password and sign in. */
export const SetupLinkButton = ({
  saleId,
  name,
  className,
}: {
  saleId: Identifier;
  name: string;
  className?: string;
}) => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const [link, setLink] = useState<string | null>(null);
  const { mutate, isPending } = useMutation({
    mutationFn: () => dataProvider.salesSetupLink(saleId),
    onSuccess: (tokenHash) => setLink(inviteLinkFor(tokenHash)),
    onError: () =>
      notify("Could not create the link. Try again.", { type: "error" }),
  });
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={className}
        disabled={isPending}
        onClick={() => mutate()}
      >
        <Link2 />
        {isPending ? "Creating link…" : "Send a setup link"}
      </Button>
      <Dialog
        open={link != null}
        onOpenChange={(open) => !open && setLink(null)}
      >
        <DialogContent className="max-w-md p-0">
          <DialogTitle className="sr-only">Setup link for {name}</DialogTitle>
          {link ? (
            <InviteLinkCard
              name={name}
              link={link}
              onDone={() => setLink(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};
