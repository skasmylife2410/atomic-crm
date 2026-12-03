import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";
import { useDataProvider, useNotify } from "ra-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import type { CrmDataProvider } from "../providers/types";
import { InviteLinkCard } from "./InviteLinkCard";
import { inviteLinkFor } from "./inviteLink";

/**
 * Makes a new one-time setup link for an existing user, for when their invite
 * expired. Shows the link in a dialog, unless `onLink` takes it.
 */
export const SetupLinkButton = ({
  email,
  name,
  onLink,
  className,
}: {
  email: string;
  name: string;
  onLink?: (link: string) => void;
  className?: string;
}) => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const [link, setLink] = useState<string | null>(null);
  const { mutate, isPending } = useMutation({
    mutationFn: () => dataProvider.salesSetupLink(email),
    onSuccess: (tokenHash) => {
      const newLink = inviteLinkFor(tokenHash);
      if (onLink) onLink(newLink);
      else setLink(newLink);
    },
    onError: (error: Error & { code?: string }) => {
      notify(
        error.code === "user_disabled"
          ? "This user is disabled. Enable them first."
          : "Could not make a setup link. Please try again.",
        { type: "error" },
      );
    },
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
        Get a new setup link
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
