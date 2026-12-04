import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { Markdown } from "./Markdown";
import { MobileBackButton } from "./MobileBackButton";
import playbook from "../../../../docs/closing-playbook.md?raw";

const TITLE = "Playbook";

// The document's own title line would repeat the page heading.
const content = playbook.replace(/^# [^\n]*\n+/, "");

/** The closing strategy, readable in the CRM: pitch, payment, domain, hand-off. */
export const PlaybookPage = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <>
        <MobileHeader>
          <MobileBackButton to="/more" />
          <div className="flex flex-1 min-w-0">
            <h1 className="text-xl font-semibold">{TITLE}</h1>
          </div>
        </MobileHeader>
        <MobileContent>
          <Markdown>{content}</Markdown>
        </MobileContent>
      </>
    );
  }

  return (
    <div className="max-w-3xl mx-auto my-8">
      <Card>
        <CardHeader>
          <CardTitle>{TITLE}</CardTitle>
        </CardHeader>
        <CardContent>
          <Markdown>{content}</Markdown>
        </CardContent>
      </Card>
    </div>
  );
};

PlaybookPage.path = "/playbook";
