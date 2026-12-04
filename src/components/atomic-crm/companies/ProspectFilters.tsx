import { cn } from "@/lib/utils";

import { DISTANCE_PRESETS } from "../geo/distance";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { ADDED_PRESETS, type ProspectFilter } from "./prospectFilters";

// Same height as the search field and the two list actions above the rows.
const SELECT =
  "h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm";

/** Phone filters for the prospect list: distance from home base, type of business, date added. */
export const ProspectFilters = ({
  filter,
  onChange,
}: {
  filter: ProspectFilter;
  onChange: (filter: ProspectFilter) => void;
}) => {
  const { companySectors, homeZipcode } = useConfigurationContext();
  const miles = [undefined, ...DISTANCE_PRESETS];
  return (
    <div className="flex flex-col gap-2">
      <div
        role="group"
        aria-label={`Distance from ${homeZipcode}`}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {miles.map((value) => (
          <button
            key={value ?? "any"}
            type="button"
            onClick={() => onChange({ ...filter, miles: value })}
            aria-pressed={filter.miles === value}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium",
              filter.miles === value
                ? "border-foreground bg-foreground text-background"
                : "border-border",
            )}
          >
            {value === undefined ? "Any distance" : `${value} mi`}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <select
          aria-label="Type of business"
          value={filter.sector ?? ""}
          onChange={(e) =>
            onChange({ ...filter, sector: e.target.value || undefined })
          }
          className={SELECT}
        >
          <option value="">Any type</option>
          {companySectors.map((sector) => (
            <option key={sector.value} value={sector.value}>
              {sector.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Date added"
          value={filter.addedDays ?? ""}
          onChange={(e) =>
            onChange({
              ...filter,
              addedDays: e.target.value ? Number(e.target.value) : undefined,
            })
          }
          className={SELECT}
        >
          <option value="">Added any time</option>
          {ADDED_PRESETS.map((preset) => (
            <option key={preset.days} value={preset.days}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
