import { UserPlus } from "lucide-react";
import { useGetIdentity, useGetList } from "ra-core";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { MobileBackButton } from "../misc/MobileBackButton";
import { SetupLinkButton } from "../sales/SetupLinkButton";
import type { Sale } from "../types";

export const UsersListMobile = () => {
  const { identity } = useGetIdentity();
  const { data: users = [], isPending } = useGetList<Sale>("sales", {
    pagination: { page: 1, perPage: 100 },
    sort: { field: "first_name", order: "ASC" },
  });
  const isAdmin = Boolean(identity?.administrator);
  return (
    <>
      <MobileHeader>
        <MobileBackButton to="/more" />
        <h1 className="flex-1 text-xl font-semibold">Users</h1>
      </MobileHeader>
      <MobileContent>
        {isAdmin ? (
          <Link
            to="/sales/create"
            className={cn(buttonVariants(), "mb-4 h-11 w-full")}
          >
            <UserPlus />
            Invite a user
          </Link>
        ) : null}
        {isPending ? null : (
          <ul className="divide-y divide-border">
            {users.map((user) => (
              <li key={user.id} className="flex flex-col gap-2 py-3">
                <div className="min-w-0">
                  <div className="font-medium">
                    {user.first_name} {user.last_name}
                    {user.administrator ? (
                      <span className="ml-2 text-xs text-muted-foreground">
                        Admin
                      </span>
                    ) : null}
                    {user.disabled ? (
                      <span className="ml-2 text-xs text-muted-foreground">
                        Disabled
                      </span>
                    ) : null}
                  </div>
                  <div className="truncate text-sm text-muted-foreground">
                    {user.email}
                  </div>
                </div>
                {isAdmin && !user.disabled && user.id !== identity?.id ? (
                  <SetupLinkButton
                    email={user.email}
                    name={user.first_name}
                    className="h-10 w-full"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </MobileContent>
    </>
  );
};
