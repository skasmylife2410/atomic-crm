import { useMutation } from "@tanstack/react-query";
import { LogOut, MonitorSmartphone } from "lucide-react";
import { useDataProvider, useLogout, useNotify } from "ra-core";
import { useState } from "react";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";

import type { CrmDataProvider } from "../../providers/types";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ToolPanel } from "./ToolLayout";

/** Account safety: end other sessions, reset the password, sign out here. */
export const SecurityTool = ({ isMobile }: { isMobile: boolean }) => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const logout = useLogout();
  const [confirmOthers, setConfirmOthers] = useState(false);

  const signOutOthers = useMutation({
    mutationFn: () => dataProvider.signOutOtherDevices(),
    onSuccess: () => {
      setConfirmOthers(false);
      notify("Signed out of every other device", { type: "success" });
    },
    onError: () =>
      notify("Could not sign out other devices. Try again.", {
        type: "error",
      }),
  });
  const buttonClass = isMobile ? "h-11 w-full" : undefined;

  return (
    <div className="flex flex-col gap-4">
      <ToolPanel
        title="Other devices"
        description="Lost a phone, or signed in on a shared computer? End every session except this one. Those devices have to sign in again."
      >
        <div className="p-4">
          <Button
            variant="outline"
            onClick={() => setConfirmOthers(true)}
            className={buttonClass}
          >
            <MonitorSmartphone />
            Sign out of other devices
          </Button>
        </div>
      </ToolPanel>
      <ToolPanel
        title="Password"
        description="Choose a new password for your account."
      >
        <ChangePasswordForm isMobile={isMobile} />
      </ToolPanel>
      <ToolPanel
        title="This device"
        description="Sign out here when you are done on a computer that is not yours."
      >
        <div className="p-4">
          <Button
            variant="outline"
            onClick={() => logout()}
            className={buttonClass}
          >
            <LogOut />
            Sign out
          </Button>
        </div>
      </ToolPanel>
      <Confirm
        isOpen={confirmOthers}
        loading={signOutOthers.isPending}
        title="Sign out of every other device?"
        content="You stay signed in here. Everywhere else, you or anyone using your account will have to sign in again."
        confirm="Sign out others"
        confirmColor="warning"
        onConfirm={() => signOutOthers.mutate()}
        onClose={() => setConfirmOthers(false)}
      />
    </div>
  );
};
