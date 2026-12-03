import { useMutation } from "@tanstack/react-query";
import { useDataProvider, useNotify } from "ra-core";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { CrmDataProvider } from "../../providers/types";

const MIN_PASSWORD_LENGTH = 8;

const passwordProblem = (password: string, confirmation: string) => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password !== confirmation) return "The two passwords do not match.";
  return null;
};

const failureMessage = (failure: Error & { code?: string }) => {
  if (failure.code === "same_password") {
    return "That is already your password. Pick a new one.";
  }
  if (failure.code === "weak_password") {
    return "That password is too easy to guess. Try a longer one.";
  }
  if (failure.code === "reauthentication_needed") {
    return "For safety, sign out and back in, then change your password.";
  }
  return "Could not change your password. Try again.";
};

/** Sets a new password for the signed-in user, right here. */
export const ChangePasswordForm = ({ isMobile }: { isMobile: boolean }) => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showProblem, setShowProblem] = useState(false);
  const problem = passwordProblem(password, confirmation);

  const change = useMutation({
    mutationFn: () => dataProvider.changeOwnPassword(password),
    onSuccess: () => {
      setPassword("");
      setConfirmation("");
      setShowProblem(false);
      notify("Password changed", { type: "success" });
    },
    onError: (failure: Error & { code?: string }) =>
      notify(failureMessage(failure), { type: "error" }),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setShowProblem(true);
    if (!problem) change.mutate();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 p-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={showProblem && Boolean(problem)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-password">Type it again</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            aria-invalid={showProblem && Boolean(problem)}
          />
        </div>
      </div>
      {showProblem && problem ? (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      ) : null}
      <div>
        <Button
          type="submit"
          disabled={change.isPending}
          className={isMobile ? "h-11 w-full" : undefined}
        >
          {change.isPending ? "Saving…" : "Save new password"}
        </Button>
      </div>
    </form>
  );
};
