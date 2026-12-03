import { Copy, MessageSquare } from "lucide-react";
import { useNotify } from "ra-core";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const InviteLinkCard = ({
  name,
  link,
  onDone,
}: {
  name: string;
  link: string;
  onDone: () => void;
}) => {
  const notify = useNotify();
  const message = `You're invited to our CRM. Open this link to set your password (works once, within 1 hour): ${link}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      notify("Invite link copied", { type: "info" });
    } catch {
      notify("Could not copy. Press and hold the link to copy it.", {
        type: "warning",
      });
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Send {name} their invite link</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          The link works once and expires in about an hour. If it expires,
          invite them again with the same email to get a new link.
        </p>
        <p className="break-all rounded-md bg-muted p-3 text-xs">{link}</p>
        <div className="grid grid-cols-2 gap-2">
          <a
            className={cn(buttonVariants(), "w-full")}
            href={`sms:?&body=${encodeURIComponent(message)}`}
          >
            <MessageSquare />
            Text it
          </a>
          <Button variant="outline" onClick={copy}>
            <Copy />
            Copy link
          </Button>
        </div>
        <Button variant="ghost" onClick={onDone}>
          Done
        </Button>
      </CardContent>
    </Card>
  );
};
