import type { Identifier } from "ra-core";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";

import { queueDetail, type SendBusiness } from "./sendBoard";

/**
 * A short list of businesses with one thing to do for each: send, or send again.
 * Shown on Today and on Billing, so both say the same thing.
 */
export const SendQueue = ({
  title,
  businesses,
  empty,
  action,
  isPrimary = false,
  onSend,
}: {
  title: string;
  businesses: SendBusiness[];
  /** What to say when nobody is in the queue; leave out to hide an empty queue. */
  empty?: string;
  /** The word on the button, e.g. "Send". */
  action: string;
  /** The queue whose button is the main thing to do on the screen. */
  isPrimary?: boolean;
  onSend: (companyId: Identifier) => void;
}) => {
  if (businesses.length === 0 && !empty) return null;
  return (
    <section className="flex flex-col gap-1">
      <h2 className="flex items-baseline gap-2 text-base font-semibold">
        {title}
        <span className="text-sm font-normal text-muted-foreground tabular-nums">
          {businesses.length}
        </span>
      </h2>
      {businesses.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {businesses.map((business) => (
            <li
              key={business.company.id}
              className="flex items-center gap-3 py-3"
            >
              <div className="min-w-0 flex-1">
                <Link
                  to={`/companies/${business.company.id}/show`}
                  className="line-clamp-2 font-medium underline-offset-2 hover:underline"
                >
                  {business.company.name}
                </Link>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {queueDetail(business)}
                </p>
              </div>
              <Button
                variant={isPrimary ? "default" : "outline"}
                className="h-10 shrink-0"
                aria-label={`${action} to ${business.company.name}`}
                onClick={() => onSend(business.company.id)}
              >
                {action}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
