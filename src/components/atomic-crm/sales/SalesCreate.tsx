import { useMutation } from "@tanstack/react-query";
import {
  CanAccess,
  Navigate,
  useDataProvider,
  useNotify,
  useRedirect,
  useTranslate,
} from "ra-core";
import { useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { SimpleForm } from "@/components/admin/simple-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { CrmDataProvider } from "../providers/types";
import type { SalesFormData } from "../types";
import { getSalesErrorNotification } from "./salesErrorNotification";
import { InviteLinkCard } from "./InviteLinkCard";
import { inviteLinkFor } from "./inviteLink";
import { SalesInputs } from "./SalesInputs";

export function SalesCreate() {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const translate = useTranslate();
  const redirect = useRedirect();
  const [invite, setInvite] = useState<{ name: string; link: string } | null>(
    null,
  );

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
      redirect("/sales");
    },
    onError: (error) => {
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

  return (
    <CanAccess
      resource="sales"
      action="create"
      accessDenied={<Navigate to="/access-denied" />}
    >
      <div className="max-w-lg w-full mx-auto mt-8">
        {invite ? (
          <InviteLinkCard
            name={invite.name}
            link={invite.link}
            onDone={() => redirect("/sales")}
          />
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
        )}
      </div>
    </CanAccess>
  );
}
