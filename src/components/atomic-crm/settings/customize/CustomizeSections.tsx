import { useGetList, useInput, useTranslate } from "ra-core";
import { useCallback, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrayInput } from "@/components/admin/array-input";
import { AutocompleteInput } from "@/components/admin/autocomplete-input";
import { SimpleFormIterator } from "@/components/admin/simple-form-iterator";
import { TextInput } from "@/components/admin/text-input";

import ImageEditorField from "../../misc/ImageEditorField";
import { SettingsTags } from "../SettingsTags";
import { validateItemsInUse } from "./validateItemsInUse";

const getCurrencyChoices = () => {
  const displayNames = new Intl.DisplayNames(
    typeof navigator !== "undefined"
      ? (navigator.languages as string[])
      : ["en"],
    { type: "currency" },
  );
  return Intl.supportedValuesOf("currency").map((code) => ({
    id: code,
    name: `${code} – ${displayNames.of(code)}`,
  }));
};

/**
 * The workspace customization cards: branding, sectors, deal pipeline,
 * note statuses, task types and tags. Each card has the id the settings
 * navigation scrolls to.
 */
export const CustomizeSections = () => {
  const translate = useTranslate();
  const currencyChoices = useMemo(() => getCurrencyChoices(), []);
  const { watch, setValue } = useFormContext();

  const dealStages = watch("dealStages");
  const dealPipelineStatuses: string[] = watch("dealPipelineStatuses") ?? [];
  const stageDisplayName = translate("crm.settings.validation.entities.stages");
  const categoryDisplayName = translate(
    "crm.settings.validation.entities.categories",
  );

  const { data: deals } = useGetList("deals", {
    pagination: { page: 1, perPage: 1000 },
  });

  const validateDealStages = useCallback(
    (stages: { value: string; label: string }[] | undefined) =>
      validateItemsInUse(stages, deals, "stage", stageDisplayName, {
        duplicate: (displayName, duplicates) =>
          translate("crm.settings.validation.duplicate", {
            display_name: displayName,
            items: duplicates.join(", "),
          }),
        inUse: (displayName, inUse) =>
          translate("crm.settings.validation.in_use", {
            display_name: displayName,
            items: inUse.join(", "),
          }),
        validating: translate("crm.settings.validation.validating"),
      }),
    [deals, stageDisplayName, translate],
  );

  const validateDealCategories = useCallback(
    (categories: { value: string; label: string }[] | undefined) =>
      validateItemsInUse(categories, deals, "categories", categoryDisplayName, {
        duplicate: (displayName, duplicates) =>
          translate("crm.settings.validation.duplicate", {
            display_name: displayName,
            items: duplicates.join(", "),
          }),
        inUse: (displayName, inUse) =>
          translate("crm.settings.validation.in_use", {
            display_name: displayName,
            items: inUse.join(", "),
          }),
        validating: translate("crm.settings.validation.validating"),
      }),
    [categoryDisplayName, deals, translate],
  );

  return (
    <div className="space-y-6">
      {/* Branding */}
      <Card id="branding">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            {translate("crm.settings.sections.branding")}
          </h2>
          <TextInput source="title" label="crm.settings.app_title" />
          <div className="flex gap-8">
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm text-muted-foreground">
                {translate("crm.settings.light_mode_logo")}
              </p>
              <ImageEditorField
                source="lightModeLogo"
                width={100}
                height={100}
                linkPosition="bottom"
                backgroundImageColor="#f5f5f5"
              />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm text-muted-foreground">
                {translate("crm.settings.dark_mode_logo")}
              </p>
              <ImageEditorField
                source="darkModeLogo"
                width={100}
                height={100}
                linkPosition="bottom"
                backgroundImageColor="#1a1a1a"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Companies */}
      <Card id="companies">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            {translate("resources.companies.name", {
              smart_count: 2,
            })}
          </h2>
          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.companies.sectors")}
          </h3>
          <ArrayInput source="companySectors" label={false} helperText={false}>
            <SimpleFormIterator disableReordering disableClear>
              <TextInput source="label" label={false} />
            </SimpleFormIterator>
          </ArrayInput>
        </CardContent>
      </Card>

      {/* Deals */}
      <Card id="deals">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            {translate("resources.deals.name", {
              smart_count: 2,
            })}
          </h2>
          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.deals.currency")}
          </h3>
          <AutocompleteInput
            source="currency"
            label={false}
            choices={currencyChoices}
            inputText={(choice) => choice?.id}
            modal
          />

          <Separator />

          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.deals.stages")}
          </h3>
          <ArrayInput
            source="dealStages"
            label={false}
            helperText={false}
            validate={validateDealStages}
          >
            <SimpleFormIterator disableClear>
              <TextInput source="label" label={false} />
            </SimpleFormIterator>
          </ArrayInput>

          <Separator />

          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.deals.pipeline_statuses")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {translate("crm.settings.deals.pipeline_help")}
          </p>
          <div className="flex flex-wrap gap-2">
            {dealStages?.map(
              (stage: { value: string; label: string }, idx: number) => {
                const isSelected = dealPipelineStatuses.includes(stage.value);
                return (
                  <Button
                    key={idx}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      if (isSelected) {
                        setValue(
                          "dealPipelineStatuses",
                          dealPipelineStatuses.filter((s) => s !== stage.value),
                        );
                      } else {
                        setValue("dealPipelineStatuses", [
                          ...dealPipelineStatuses,
                          stage.value,
                        ]);
                      }
                    }}
                  >
                    {stage.label || stage.value}
                  </Button>
                );
              },
            )}
          </div>

          <Separator />

          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.deals.categories")}
          </h3>
          <ArrayInput
            source="dealCategories"
            label={false}
            helperText={false}
            validate={validateDealCategories}
          >
            <SimpleFormIterator disableReordering disableClear>
              <TextInput source="label" label={false} />
            </SimpleFormIterator>
          </ArrayInput>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card id="notes">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            {translate("resources.notes.name", {
              smart_count: 2,
            })}
          </h2>
          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.notes.statuses")}
          </h3>
          <ArrayInput source="noteStatuses" label={false} helperText={false}>
            <SimpleFormIterator inline disableReordering disableClear>
              <TextInput source="label" label={false} className="flex-1" />
              <ColorInput source="color" />
            </SimpleFormIterator>
          </ArrayInput>
        </CardContent>
      </Card>

      {/* Tasks */}
      <Card id="tasks">
        <CardContent className="space-y-4">
          <h2 className="text-xl font-semibold text-muted-foreground">
            {translate("resources.tasks.name", {
              smart_count: 2,
            })}
          </h2>
          <h3 className="text-lg font-medium text-muted-foreground">
            {translate("crm.settings.tasks.types")}
          </h3>
          <ArrayInput source="taskTypes" label={false} helperText={false}>
            <SimpleFormIterator disableReordering disableClear>
              <TextInput source="label" label={false} />
            </SimpleFormIterator>
          </ArrayInput>
        </CardContent>
      </Card>

      <SettingsTags />
    </div>
  );
};

/** A minimal color picker input compatible with ra-core's useInput. */
const ColorInput = ({ source }: { source: string }) => {
  const { field } = useInput({ source });
  return (
    <input
      type="color"
      {...field}
      value={field.value || "#000000"}
      className="w-9 h-9 shrink-0 cursor-pointer appearance-none rounded border bg-transparent p-0.5 [&::-webkit-color-swatch-wrapper]:cursor-pointer [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:cursor-pointer [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-none [&::-moz-color-swatch]:cursor-pointer [&::-moz-color-swatch]:rounded-sm [&::-moz-color-swatch]:border-none"
    />
  );
};
