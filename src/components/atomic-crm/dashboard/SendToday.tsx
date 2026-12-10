import { useState } from "react";
import { Card } from "@/components/ui/card";

import { SendQueue } from "../send/SendQueue";
import { SendSheet, type SendTarget } from "../send/SendSheet";
import { useSendBoard } from "../send/useSendBoard";

/** First thing on Today: the demos that are built and not sent, then who was sent one and has not paid. */
export const SendToday = () => {
  const board = useSendBoard();
  const [sending, setSending] = useState<SendTarget | null>(null);
  if (board.isPending) return null;
  return (
    <>
      <Card className="gap-4 p-4">
        <SendQueue
          title="Demo ready, not sent"
          businesses={board.ready}
          empty="Every demo you built has been sent."
          action="Send"
          isPrimary
          onSend={(companyId) => setSending({ companyId })}
        />
        <SendQueue
          title="Waiting to pay"
          businesses={board.waiting}
          action="Send again"
          onSend={(companyId) => setSending({ companyId })}
        />
      </Card>
      <SendSheet target={sending} onClose={() => setSending(null)} />
    </>
  );
};
