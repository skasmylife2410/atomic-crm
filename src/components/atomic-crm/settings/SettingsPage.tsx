import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";

import { CustomizeForm } from "./customize/CustomizeForm";
import { CustomizeSaveBar } from "./customize/CustomizeSaveBar";
import { CustomizeSections } from "./customize/CustomizeSections";
import { CUSTOMIZE_SECTIONS } from "./customize/sectionIds";
import { SettingsNav } from "./SettingsNav";
import {
  findTool,
  SETTINGS_TOOLS,
  type SettingsTool,
} from "./tools/settingsTools";

/**
 * Desktop settings: workspace tools (overview, data health, website monitor,
 * backup, team, security) and the customization form, one per URL so the
 * back button and links work: /settings/health, /settings/deals...
 */
export const SettingsPage = () => {
  const { section } = useParams();
  const isCustomize = CUSTOMIZE_SECTIONS.some(({ id }) => id === section);
  const tool = findTool(section) ?? SETTINGS_TOOLS[0];
  const current = isCustomize ? section! : tool.id;

  return (
    <div className="mt-4 flex gap-8 pb-20">
      <SettingsNav current={current} />
      <div className="min-w-0 flex-1">
        {isCustomize ? (
          <CustomizeView section={section!} />
        ) : (
          <ToolView tool={tool} />
        )}
      </div>
    </div>
  );
};

SettingsPage.path = "/settings";

const ToolView = ({ tool }: { tool: SettingsTool }) => {
  const navigate = useNavigate();
  return (
    <div className="max-w-3xl">
      <header className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">{tool.title}</h2>
        <p className="text-sm text-muted-foreground">{tool.description}</p>
      </header>
      <tool.Component
        isMobile={false}
        openTool={(id) => navigate(`${SettingsPage.path}/${id}`)}
      />
    </div>
  );
};

const CustomizeView = ({ section }: { section: string }) => {
  // The whole form stays mounted: picking a section scrolls to its card.
  useEffect(() => {
    document
      .getElementById(section)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [section]);
  return (
    <div className="max-w-2xl">
      <CustomizeForm>
        <CustomizeSections />
        <CustomizeSaveBar
          variant="page"
          onCancel={() => window.history.back()}
        />
      </CustomizeForm>
    </div>
  );
};
