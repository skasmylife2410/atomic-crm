import { useCreate, useGetIdentity, useNotify } from "ra-core";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";

import { FormDrawer } from "../misc/FormDrawer";
import type { AgentProfile } from "./agentRoster";

interface AskAgentSheetProps {
  agent: AgentProfile | null;
  onClose: () => void;
}

/** Hand a job to an agent in plain words. It joins the queue the worker drains. */
export const AskAgentSheet = ({ agent, onClose }: AskAgentSheetProps) => {
  const isMobile = useIsMobile();
  const open = agent !== null;
  const title = agent ? `Ask ${agent.name}` : "Ask";
  const description = "It joins the queue; the result shows up on this page.";
  if (isMobile) {
    return (
      <FormDrawer open={open} onOpenChange={(next) => !next && onClose()}>
        <div className="box-content flex h-14 shrink-0 items-center border-b pl-4 pr-13">
          <DrawerTitle className="min-w-0 flex-1 truncate text-xl font-semibold">
            {title}
          </DrawerTitle>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-4 text-sm text-muted-foreground">{description}</p>
          {agent ? <AskForm agent={agent} onDone={onClose} /> : null}
        </div>
      </FormDrawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {agent ? <AskForm agent={agent} onDone={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
};

const AskForm = ({
  agent,
  onDone,
}: {
  agent: AgentProfile;
  onDone: () => void;
}) => {
  const { identity } = useGetIdentity();
  const notify = useNotify();
  const [create, { isPending }] = useCreate();
  const [request, setRequest] = useState("");

  const send = () => {
    const text = request.trim();
    if (!text) return;
    create(
      "agent_requests",
      {
        data: {
          agent: agent.id,
          request: text,
          status: "queued",
          sales_id: identity?.id,
          created_at: new Date().toISOString(),
        },
      },
      {
        onSuccess: () => {
          notify(`${agent.name} has it`, { type: "info" });
          setRequest("");
          onDone();
        },
        onError: () =>
          notify("Could not send that. Try again.", { type: "error" }),
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">{agent.does}</p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        What do you need?
        <textarea
          value={request}
          onChange={(e) => setRequest(e.target.value)}
          rows={4}
          data-autofocus
          placeholder={agent.example}
          className="w-full rounded-lg border border-input bg-background p-3 text-base font-normal"
        />
      </label>
      <Button
        onClick={send}
        disabled={isPending || !request.trim()}
        className="h-12"
      >
        Send to {agent.name}
      </Button>
    </div>
  );
};
