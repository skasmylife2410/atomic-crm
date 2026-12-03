import { RotateCcw, Save } from "lucide-react";
import { useTranslate } from "ra-core";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { defaultConfiguration } from "../../root/defaultConfiguration";

/**
 * Reset to defaults, cancel and save. On a page it is pinned to the bottom of
 * the window, lined up with the form; in a sheet it is the sheet's footer.
 */
export const CustomizeSaveBar = ({
  variant,
  onCancel,
}: {
  variant: "page" | "sheet";
  onCancel: () => void;
}) => {
  const translate = useTranslate();
  const {
    reset,
    formState: { isSubmitting },
  } = useFormContext();

  const resetButton = (
    <Button
      type="button"
      variant="ghost"
      onClick={() =>
        reset({
          ...defaultConfiguration,
          lightModeLogo: { src: defaultConfiguration.lightModeLogo },
          darkModeLogo: { src: defaultConfiguration.darkModeLogo },
        })
      }
    >
      <RotateCcw className="mr-1 h-4 w-4" />
      {translate("crm.settings.reset_defaults")}
    </Button>
  );
  const saveButton = (
    <Button
      type="submit"
      disabled={isSubmitting}
      className={variant === "sheet" ? "h-12 flex-1" : undefined}
    >
      <Save className="mr-1 h-4 w-4" />
      {isSubmitting
        ? translate("crm.settings.saving")
        : translate("ra.action.save")}
    </Button>
  );

  if (variant === "sheet") {
    return (
      <div className="mt-auto flex w-full items-center gap-2 border-t p-4">
        {resetButton}
        {saveButton}
      </div>
    );
  }

  return (
    <div className="fixed right-0 bottom-0 left-0 border-t bg-background p-4">
      <div className="mx-auto flex max-w-screen-xl gap-8 px-4">
        <div className="hidden w-48 shrink-0 md:block" />
        <div className={cn("flex min-w-0 max-w-2xl flex-1 justify-between")}>
          {resetButton}
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              {translate("ra.action.cancel")}
            </Button>
            {saveButton}
          </div>
        </div>
      </div>
    </div>
  );
};
