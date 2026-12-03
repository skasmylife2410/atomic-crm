import { useMutation } from "@tanstack/react-query";
import {
  CanAccess,
  Navigate,
  useDataProvider,
  useNotify,
  useRedirect,
  useTranslate,
} from "ra-core";
import { useState, type ReactNode } from "react";
import type { SubmitHandler } from "react-hook-form";
import { SimpleForm } from "@/components/admin/simple-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { MobileBackButton } from "../misc/MobileBackButton";
import type { CrmDataProvider } from "../providers/types";
import type { SalesFormData } from "../types";
import { getSalesErrorNotification } from "./salesErrorNotification";
import { InviteLinkCard } from "./InviteLinkCard";
import { inviteLinkFor } from "./inviteLink";
import { SalesInputs } from "./SalesInputs";
import { SetupLinkButton } from "./SetupLinkButton";

export function SalesCreate() {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const translate = useTranslate();
  const redirect = useRedirect();
  const isMobile = useIsMobile();
  // Phones have no users list, so they go back to Settings, where the invite button is.
  const backTo = isMobile ? "/settings" : "/sales";
  const [invite, setInvite] = useState<{ name: string; link: string } | null>(
    null,
  );
  const [existing, setExisting] = useState<{
    name: string;
    email: string;
  } | null>(null);

  const { mutate } = useMutation({
    mutationKey: ["signup"],
    mutationFn: async (data: SalesFormData) => {
      return dataProvider.salesCreate(data);
    },
    onSuccess: (sale) => {
      if (sale.invite_token_hash) {
        setInvite({
          name: sale.first_name,
          link: inviteLinkFor(sale.invite_token_hash),
        });
        return;
      }
      notify("resources.sales.create.success", {
        messageArgs: {
          _: "User created. They will soon receive an email to set their password.",
        },
      });
      redirect(backTo);
    },
    onError: (error: Error & { code?: string; email?: string }, data) => {
      // Inviting someone again usually means their link expired: offer a new one.
      if (error.code === "email_taken") {
        setExisting({
          name: data.first_name,
          email: error.email ?? data.email,
        });
        return;
      }
      const { message, args } = getSalesErrorNotification(
        error,
        error.message ||
          translate("resources.sales.create.error", {
            _: "An error occurred while creating the user.",
          }),
      );
      notify(message, { type: "error", messageArgs: args });
    },
  });
  const onSubmit: SubmitHandler<SalesFormData> = async (data) => {
    mutate(data);
  };

  const content = invite ? (
    <InviteLinkCard
      name={invite.name}
      link={invite.link}
      onDone={() => redirect(backTo)}
    />
  ) : existing ? (
    <Card>
      <CardHeader>
        <CardTitle>{existing.email} already has an account</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          If their invite link expired or they can't sign in, make a new setup
          link and send it to them.
        </p>
        <SetupLinkButton
          email={existing.email}
          name={existing.name}
          className="h-11"
          onLink={(link) => setInvite({ name: existing.name, link })}
        />
        <Button variant="ghost" onClick={() => setExisting(null)}>
          Back
        </Button>
      </CardContent>
    </Card>
  ) : (
    <Card>
      <CardHeader>
        <CardTitle>
          {translate("resources.sales.create.title", {
            _: "Create a new user",
          })}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <SimpleForm onSubmit={onSubmit as SubmitHandler<any>}>
          <SalesInputs />
        </SimpleForm>
      </CardContent>
    </Card>
  );

  return (
    <CanAccess
      resource="sales"
      action="create"
      accessDenied={<Navigate to="/access-denied" />}
    >
      {isMobile ? (
        <MobilePage backTo={backTo}>{content}</MobilePage>
      ) : (
        <div className="max-w-lg w-full mx-auto mt-8">{content}</div>
      )}
    </CanAccess>
  );
}

const MobilePage = ({
  backTo,
  children,
}: {
  backTo: string;
  children: ReactNode;
}) => (
  <>
    <MobileHeader>
      <div className="flex items-center gap-2">
        <MobileBackButton to={backTo} />
        <h1 className="text-xl font-semibold">Invite a user</h1>
      </div>
    </MobileHeader>
    <MobileContent>{children}</MobileContent>
  </>
);
