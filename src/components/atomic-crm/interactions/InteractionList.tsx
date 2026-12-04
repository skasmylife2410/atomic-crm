import { useGetList } from "ra-core";

import type { Company, Interaction } from "../types";
import { formatRelativeDate } from "../misc/RelativeDate";
import { kindOption, outcomeLabel } from "./interactionKinds";

const sentence = (verb: string) => verb.charAt(0).toUpperCase() + verb.slice(1);

/** The last touches with this business, newest first: "Called · No answer · yesterday". */
export const InteractionList = ({
  company,
  limit = 8,
}: {
  company: Pick<Company, "id">;
  limit?: number;
}) => {
  const { data: interactions = [], isPending } = useGetList<Interaction>(
    "interactions",
    {
      pagination: { page: 1, perPage: limit },
      sort: { field: "date", order: "DESC" },
      filter: { company_id: company.id },
    },
  );
  return (
    <section className="flex flex-col gap-2" aria-labelledby="interactions">
      <h3 id="interactions" className="text-sm font-semibold">
        Last touches
      </h3>
      {isPending ? null : interactions.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nothing logged yet. Call, text, email or log a visit above.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {interactions.map((interaction) => {
            const kind = kindOption(interaction.kind);
            const outcome = outcomeLabel(interaction.kind, interaction.outcome);
            return (
              <li key={interaction.id} className="flex gap-3 py-2.5">
                <kind.Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate font-medium">
                      {sentence(kind.verb)}
                      {outcome ? (
                        <span className="font-normal text-muted-foreground">
                          {" · "}
                          {outcome}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatRelativeDate(interaction.date)}
                    </span>
                  </div>
                  {interaction.note ? (
                    <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
                      {interaction.note}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
