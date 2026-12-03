import { ChevronRight, Palette } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";
import { DrawerTitle } from "@/components/ui/drawer";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";

import { FormDrawer } from "../misc/FormDrawer";
import { CustomizeForm } from "./customize/CustomizeForm";
import { CustomizeSaveBar } from "./customize/CustomizeSaveBar";
import { CustomizeSections } from "./customize/CustomizeSections";
import { SectionLabel, SettingsGroup } from "./SettingsGroup";
import {
  findTool,
  SETTINGS_TOOLS,
  type SettingsTool,
} from "./tools/settingsTools";

const SheetHeader = ({ children }: { children: ReactNode }) => (
  <div className="box-content flex h-14 shrink-0 items-center border-b pr-13 pl-4">
    <DrawerTitle className="min-w-0 flex-1 truncate text-xl font-semibold">
      {children}
    </DrawerTitle>
  </div>
);

const ToolRow = ({
  title,
  description,
  icon,
  onClick,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  onClick: () => void;
}) => (
  <Item
    size="sm"
    className="w-full cursor-pointer text-left"
    render={<button type="button" onClick={onClick} />}
  >
    <ItemMedia className="text-muted-foreground">{icon}</ItemMedia>
    <ItemContent className="min-w-0">
      <ItemTitle className="font-normal">{title}</ItemTitle>
      <ItemDescription className="truncate">{description}</ItemDescription>
    </ItemContent>
    <ItemActions>
      <ChevronRight className="size-4 text-muted-foreground" />
    </ItemActions>
  </Item>
);

/** The settings tools on a phone: one row each, opening a full-screen sheet. */
export const SettingsToolsSection = () => {
  const [openId, setOpenId] = useState<string | null>(null);
  // Kept after closing so the sheet keeps its content while it slides away.
  const [shown, setShown] = useState<SettingsTool | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const open = (id: string) => {
    setShown(findTool(id) ?? null);
    setOpenId(id);
  };

  return (
    <div>
      <SectionLabel>Tools</SectionLabel>
      <SettingsGroup>
        {SETTINGS_TOOLS.map((tool, index) => (
          <Fragment key={tool.id}>
            {index > 0 ? <ItemSeparator /> : null}
            <ToolRow
              title={tool.title}
              description={tool.description}
              icon={<tool.Icon className="size-5" />}
              onClick={() => open(tool.id)}
            />
          </Fragment>
        ))}
        <ItemSeparator />
        <ToolRow
          title="Customize workspace"
          description="Name, logo, pipeline stages, sectors, tags"
          icon={<Palette className="size-5" />}
          onClick={() => setCustomizeOpen(true)}
        />
      </SettingsGroup>

      <FormDrawer
        open={openId !== null}
        onOpenChange={(isOpen) => !isOpen && setOpenId(null)}
      >
        {shown ? (
          <>
            <SheetHeader>{shown.title}</SheetHeader>
            <div className="flex-1 overflow-y-auto p-4 pb-8">
              <shown.Component isMobile openTool={open} />
            </div>
          </>
        ) : null}
      </FormDrawer>

      <FormDrawer open={customizeOpen} onOpenChange={setCustomizeOpen}>
        {customizeOpen ? (
          <CustomizeForm
            className="flex min-h-0 flex-1 flex-col"
            onSaved={() => setCustomizeOpen(false)}
          >
            <SheetHeader>Customize workspace</SheetHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <CustomizeSections />
            </div>
            <CustomizeSaveBar
              variant="sheet"
              onCancel={() => setCustomizeOpen(false)}
            />
          </CustomizeForm>
        ) : null}
      </FormDrawer>
    </div>
  );
};
