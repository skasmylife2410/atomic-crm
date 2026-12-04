import {
  Building,
  CalendarPlus,
  Globe,
  MapPin,
  PhoneOff,
  Truck,
  Users,
} from "lucide-react";
import { FilterLiveForm, useGetIdentity, useTranslate } from "ra-core";
import { ToggleFilterButton } from "@/components/admin/toggle-filter-button";
import { SearchInput } from "@/components/admin/search-input";

import { FilterCategory } from "../filters/FilterCategory";
import { DISTANCE_PRESETS, zipsWithinFilter } from "../geo/distance";
import { useConfigurationContext } from "../root/ConfigurationContext";
import { AccountManagerFilter } from "../sales/AccountManagerInput";
import { getTranslatedCompanySizeLabel } from "./getTranslatedCompanySizeLabel";
import { ADDED_PRESETS, addedSince } from "./prospectFilters";
import { sizes } from "./sizes";

export const CompanyListFilter = () => {
  const { identity } = useGetIdentity();
  const { companySectors, homeZipcode } = useConfigurationContext();
  const translate = useTranslate();
  const translatedSizes = sizes.map((size) => ({
    ...size,
    name: getTranslatedCompanySizeLabel(size, translate),
  }));
  return (
    <div className="w-52 min-w-52 flex flex-col gap-8">
      <FilterLiveForm>
        <SearchInput source="q" />
      </FilterLiveForm>

      <FilterCategory
        icon={<MapPin className="h-4 w-4" />}
        label={`Distance from ${homeZipcode}`}
      >
        {DISTANCE_PRESETS.map((miles) => (
          <ToggleFilterButton
            className="w-full justify-between"
            label={`Within ${miles} mi`}
            key={miles}
            value={{ "zipcode@in": zipsWithinFilter(miles, homeZipcode) }}
          />
        ))}
      </FilterCategory>

      <FilterCategory
        icon={<Truck className="h-4 w-4" />}
        label="resources.companies.fields.sector"
      >
        {companySectors.map((sector) => (
          <ToggleFilterButton
            className="w-full justify-between"
            label={sector.label}
            key={sector.value}
            value={{ sector: sector.value }}
          />
        ))}
      </FilterCategory>

      <FilterCategory icon={<CalendarPlus className="h-4 w-4" />} label="Added">
        {ADDED_PRESETS.map((preset) => (
          <ToggleFilterButton
            className="w-full justify-between"
            label={preset.label}
            key={preset.days}
            value={{ "created_at@gte": addedSince(preset.days) }}
          />
        ))}
      </FilterCategory>

      <FilterCategory icon={<Globe className="h-4 w-4" />} label="Website">
        <ToggleFilterButton
          className="w-full justify-between"
          label="No website"
          value={{ "website@is": null }}
        />
        <ToggleFilterButton
          className="w-full justify-between"
          label="Has a website"
          value={{ "website@not.is": null }}
        />
      </FilterCategory>

      <FilterCategory icon={<PhoneOff className="h-4 w-4" />} label="Calling">
        <ToggleFilterButton
          className="w-full justify-between"
          label="OK to call"
          value={{ do_not_call: false, "on_dnc_registry@not.is": true }}
        />
        <ToggleFilterButton
          className="w-full justify-between"
          label="Do not call"
          value={{ do_not_call: true }}
        />
        <ToggleFilterButton
          className="w-full justify-between"
          label="On the Do Not Call list"
          value={{ on_dnc_registry: true }}
        />
      </FilterCategory>

      <FilterCategory
        icon={<Building className="h-4 w-4" />}
        label="resources.companies.fields.size"
      >
        {translatedSizes.map((size) => (
          <ToggleFilterButton
            className="w-full justify-between"
            label={size.name}
            key={size.name}
            value={{ size: size.id }}
          />
        ))}
      </FilterCategory>

      <FilterCategory
        icon={<Users className="h-4 w-4" />}
        label="resources.companies.fields.sales_id"
      >
        <ToggleFilterButton
          className="w-full justify-between"
          label={translate("crm.common.me")}
          value={{ sales_id: identity?.id }}
        />
        <AccountManagerFilter className="w-full justify-between" />
      </FilterCategory>
    </div>
  );
};
