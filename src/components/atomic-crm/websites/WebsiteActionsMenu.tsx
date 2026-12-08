import {
  Copy,
  Ellipsis,
  Pencil,
  Presentation,
  Send,
  Share,
  Trash2,
} from "lucide-react";
import { useDelete, useNotify } from "ra-core";
import { useState } from "react";
import { Confirm } from "@/components/admin/confirm";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { Website, WebsiteStatus } from "../types";
import { previewSlug } from "./previewLinks";
import { ShareWithPlansDialog } from "./ShareWithPlansDialog";
import { useWebsiteActions } from "./useWebsiteActions";
import { websiteStatus, websiteStatusChoices } from "./websiteStatuses";
import { WebsiteStatusDot } from "./WebsiteStatusLabel";

export const WebsiteActionsMenu = ({
  website,
  onEdit,
  onPresent,
}: {
  website: Website;
  onEdit: () => void;
  onPresent: () => void;
}) => {
  const { copyLink, shareLink, setStatus, canShare } = useWebsiteActions();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [sharePlans, setSharePlans] = useState(false);
  const [deleteOne, { isPending: isDeleting }] = useDelete<Website>();
  const notify = useNotify();

  const handleDelete = () =>
    deleteOne(
      "websites",
      { id: website.id, previousData: website },
      {
        onSuccess: () => {
          setConfirmDelete(false);
          notify(`${website.name} deleted`, { type: "success" });
        },
        onError: () =>
          notify("Could not delete the website. Try again.", {
            type: "error",
          }),
      },
    );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="-my-1 -mr-1 shrink-0"
              aria-label={`Manage ${website.name}`}
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={onPresent}>
              <Presentation />
              Present
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => copyLink(website)}>
              <Copy />
              Copy link
            </DropdownMenuItem>
            {canShare ? (
              <DropdownMenuItem onClick={() => shareLink(website)}>
                <Share />
                Share…
              </DropdownMenuItem>
            ) : null}
            {previewSlug(website.url) ? (
              <DropdownMenuItem onClick={() => setSharePlans(true)}>
                <Send />
                Share with plans…
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem onClick={onEdit}>
              <Pencil />
              Edit details
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Status</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={websiteStatus(website)}
              onValueChange={(value) =>
                value !== websiteStatus(website) &&
                setStatus(website, value as WebsiteStatus)
              }
            >
              {websiteStatusChoices.map(({ id, name }) => (
                <DropdownMenuRadioItem key={id} value={id}>
                  <WebsiteStatusDot status={id} />
                  {name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ShareWithPlansDialog
        website={website}
        open={sharePlans}
        onClose={() => setSharePlans(false)}
      />
      <Confirm
        isOpen={confirmDelete}
        loading={isDeleting}
        title={`Delete ${website.name}?`}
        content="It leaves your portfolio for good. The site itself stays online. To hide it without losing it, set its status to Archived instead."
        confirm="Delete"
        confirmColor="warning"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </>
  );
};
