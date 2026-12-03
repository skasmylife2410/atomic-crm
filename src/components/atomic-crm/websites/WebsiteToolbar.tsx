import { Search, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import type {
  WebsiteGroupBy,
  WebsiteStatusFilter,
  countWebsitesByStatus,
} from "./websitePortfolio";
import { websiteStatusChoices } from "./websiteStatuses";
import { WebsiteStatusDot } from "./WebsiteStatusLabel";

const groupByChoices: { value: WebsiteGroupBy; label: string }[] = [
  { value: "business", label: "By business" },
  { value: "status", label: "By status" },
  { value: "type", label: "By type" },
  { value: "none", label: "No groups" },
];

const statusFilters: { value: WebsiteStatusFilter; label: string }[] = [
  { value: "active", label: "Active" },
  ...websiteStatusChoices.map(({ id, name }) => ({ value: id, label: name })),
];

export const WebsiteToolbar = ({
  query,
  onQueryChange,
  status,
  onStatusChange,
  groupBy,
  onGroupByChange,
  counts,
  isMobile,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  status: WebsiteStatusFilter;
  onStatusChange: (status: WebsiteStatusFilter) => void;
  groupBy: WebsiteGroupBy;
  onGroupByChange: (groupBy: WebsiteGroupBy) => void;
  counts: ReturnType<typeof countWebsitesByStatus>;
  isMobile: boolean;
}) => (
  <div
    className={cn(
      "flex gap-3",
      isMobile ? "flex-col" : "flex-wrap items-center",
    )}
  >
    <div className={cn("flex gap-2", isMobile ? null : "contents")}>
      <InputGroup className={isMobile ? "flex-1" : "w-64"}>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search sites"
          aria-label="Search websites"
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => onQueryChange("")}
            >
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
      <Select
        value={groupBy}
        onValueChange={(value) => value && onGroupByChange(value)}
        items={groupByChoices}
      >
        <SelectTrigger
          aria-label="Group websites"
          className={isMobile ? "shrink-0" : "order-last ml-auto"}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {groupByChoices.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    <div
      className={cn(
        isMobile ? "-mx-4 overflow-x-auto px-4 [scrollbar-width:none]" : null,
      )}
    >
      <ToggleGroup
        value={[status]}
        onValueChange={([value]) =>
          value && onStatusChange(value as WebsiteStatusFilter)
        }
        variant="outline"
        size="sm"
        spacing={0}
        aria-label="Show sites by status"
      >
        {statusFilters.map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value} className="gap-1.5 px-2.5">
            {value === "active" ? null : <WebsiteStatusDot status={value} />}
            {label}
            <span className="text-muted-foreground tabular-nums">
              {counts[value]}
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  </div>
);
