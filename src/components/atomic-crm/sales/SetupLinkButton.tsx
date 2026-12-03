import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";
import { useDataProvider, useNotify } from "ra-core";
import { Button } from "@/components/ui/button";

import type { CrmDataProvider } from "../providers/types";
import { inviteLinkFor } from "./inviteLink";

/** Makes a new one-time setup link for an existing user, for when their invite expired. */
export const SetupLinkButton = ({
  email,
  onLink,
  className,
}: {
  email: string;
  onLink: (link: string) => void;
  className?: string;
}) => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const { mutate, isPending } = useMutation({
    mutationFn: () => dataProvider.salesSetupLink(email),
    onSuccess: (tokenHash) => onLink(inviteLinkFor(tokenHash)),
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
  );
};
