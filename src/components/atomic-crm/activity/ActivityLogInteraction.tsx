import { useGetIdentity } from "ra-core";

import { ReferenceField } from "@/components/admin/reference-field";
import { useIsMobile } from "@/hooks/use-mobile";
import { CompanyAvatar } from "../companies/CompanyAvatar";
import { kindOption, outcomeLabel } from "../interactions/interactionKinds";
import { RelativeDate } from "../misc/RelativeDate";
import { useGetSalesName } from "../sales/useGetSalesName";
import type { ActivityInteractionLogged } from "../types";
import { useActivityLogContext } from "./ActivityLogContext";

type ActivityLogInteractionProps = {
  activity: ActivityInteractionLogged;
};

/** "You called Glam Nails · No answer · yesterday at 3:12 PM", with the note under it. */
export function ActivityLogInteraction({
  activity,
}: ActivityLogInteractionProps) {
  const context = useActivityLogContext();
  const isMobile = useIsMobile();
  const { identity, isPending } = useGetIdentity();
  const { interaction } = activity;
  const isCurrentUser = !isPending && identity?.id === activity.sales_id;
  const salesName = useGetSalesName(activity.sales_id ?? undefined, {
    enabled: !isCurrentUser && activity.sales_id != null,
  });
  const kind = kindOption(interaction.kind);
  const outcome = outcomeLabel(interaction.kind, interaction.outcome);
  const note = interaction.note?.replace(/\s+/g, " ").trim();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex w-full flex-row items-start gap-2">
        <ReferenceField
          source="company_id"
          reference="companies"
          record={interaction}
          link={false}
        >
          <CompanyAvatar width={20} height={20} />
        </ReferenceField>
        <span className="flex-grow text-sm text-muted-foreground">
          <kind.Icon className="mr-1.5 inline size-3.5 align-[-2px]" />
          {isCurrentUser ? "You" : salesName || "Someone"} {kind.verb}
          {context !== "company" && (
            <>
              {" "}
              <ReferenceField
                source="company_id"
                reference="companies"
                record={interaction}
                link={isMobile ? false : "show"}
              />
            </>
          )}
          {outcome ? ` · ${outcome}` : ""}
          {context === "all" && (
            <>
              {" · "}
              <RelativeDate date={activity.date} />
            </>
          )}
        </span>
        {context === "company" && (
          <span className="shrink-0 text-sm text-muted-foreground">
            <RelativeDate date={activity.date} />
          </span>
        )}
      </div>
      {note ? (
        <p className="text-sm line-clamp-3 md:max-w-150">{note}</p>
      ) : null}
    </div>
  );
}
