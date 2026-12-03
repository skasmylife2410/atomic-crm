import { cn } from "@/lib/utils";

import type { WebsiteStatus } from "../types";
import { websiteStatusDotClass, websiteStatusLabel } from "./websiteStatuses";

export const WebsiteStatusDot = ({
  status,
  className,
}: {
  status: WebsiteStatus;
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-block size-2 shrink-0 rounded-full",
      websiteStatusDotClass[status],
      className,
    )}
  />
);

export const WebsiteStatusLabel = ({ status }: { status: WebsiteStatus }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium">
    <WebsiteStatusDot status={status} />
    {websiteStatusLabel(status)}
  </span>
);
