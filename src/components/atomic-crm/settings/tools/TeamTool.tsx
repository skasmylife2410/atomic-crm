import { useMutation } from "@tanstack/react-query";
import { Ellipsis, Link2, Pencil, UserPlus } from "lucide-react";
import {
  useCreatePath,
  useDataProvider,
  useCanAccess,
  useGetIdentity,
  useGetList,
  useNotify,
} from "ra-core";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

import type { CrmDataProvider } from "../../providers/types";
import { InviteLinkCard } from "../../sales/InviteLinkCard";
import { inviteLinkFor } from "../../sales/inviteLink";
import type { Sale } from "../../types";
import { StateDot, ToolMessage, ToolPanel } from "./ToolLayout";

const fullName = (sale: Sale) =>
  [sale.first_name, sale.last_name].filter(Boolean).join(" ") || sale.email;

const initials = (sale: Sale) =>
  [sale.first_name, sale.last_name]
    .map((part) => part?.trim()[0] ?? "")
    .join("")
    .toUpperCase() || "?";

/** Who has access, their role, and new setup links for anyone locked out. */
export const TeamTool = ({ isMobile }: { isMobile: boolean }) => {
  const { identity } = useGetIdentity();
  // Only admins may create or change people (see providers/commons/canAccess).
  const { canAccess: isAdmin = false } = useCanAccess({
    resource: "sales",
    action: "create",
  });
  const { data, isPending, error } = useGetList<Sale>("sales", {
    pagination: { page: 1, perPage: 200 },
    sort: { field: "first_name", order: "ASC" },
  });
  const dataProvider = useDataProvider<CrmDataProvider>();
  const notify = useNotify();
  const createPath = useCreatePath();
  const navigate = useNavigate();
  const [sent, setSent] = useState<{ name: string; link: string } | null>(null);
  const setupLink = useMutation({
    mutationFn: (sale: Sale) => dataProvider.salesSetupLink(sale.email),
    onSuccess: (tokenHash, sale) =>
      setSent({
        name: sale.first_name || fullName(sale),
        link: inviteLinkFor(tokenHash),
      }),
    onError: (failure: Error & { code?: string }) =>
      notify(
        failure.code === "user_disabled"
          ? "This user is disabled. Enable them first."
          : "Could not make a setup link. Try again.",
        { type: "error" },
      ),
  });

  if (isPending) return <Skeleton className="h-56 rounded-xl" />;
  if (error) {
    return (
      <ToolPanel>
        <ToolMessage>Could not load your team. Try again.</ToolMessage>
      </ToolPanel>
    );
  }

  const members = data ?? [];
  const active = members.filter((sale) => !sale.disabled).length;

  return (
    <div className="flex flex-col gap-4">
      {sent ? (
        <InviteLinkCard
          name={sent.name}
          link={sent.link}
          onDone={() => setSent(null)}
        />
      ) : null}
      <ToolPanel
        title={`${active} ${active === 1 ? "person" : "people"} with access`}
        description={
          isAdmin
            ? "Invite someone and send them a one-time link to set their password."
            : "Only admins can invite or change people."
        }
        actions={
          isAdmin ? (
            <Link to="/sales/create" className={buttonVariants({ size: "sm" })}>
              <UserPlus />
              Invite
            </Link>
          ) : null
        }
      >
        <ul className="divide-y">
          {members.map((sale) => {
            const isYou = sale.id === identity?.id;
            // You are signed in already: no setup link, and on a phone no menu.
            const canManage = isAdmin && !(isYou && isMobile);
            return (
              <li key={sale.id} className="flex items-center gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full border text-xs font-medium"
                >
                  {initials(sale)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {fullName(sale)}
                    {isYou ? (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        (you)
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {sale.email}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs">
                  <StateDot state={sale.disabled ? "idle" : "good"} />
                  {sale.disabled
                    ? "Disabled"
                    : sale.administrator
                      ? "Admin"
                      : "Member"}
                </span>
                {canManage ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Manage ${fullName(sale)}`}
                        />
                      }
                    >
                      <Ellipsis />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-48">
                      {sale.disabled || isYou ? null : (
                        <DropdownMenuItem
                          onClick={() => setupLink.mutate(sale)}
                          disabled={setupLink.isPending}
                        >
                          <Link2 />
                          Get a setup link
                        </DropdownMenuItem>
                      )}
                      {isMobile ? null : (
                        <DropdownMenuItem
                          onClick={() =>
                            navigate(
                              createPath({
                                resource: "sales",
                                id: sale.id,
                                type: "edit",
                              }),
                            )
                          }
                        >
                          <Pencil />
                          Edit, make admin or disable
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </li>
            );
          })}
        </ul>
      </ToolPanel>
    </div>
  );
};
