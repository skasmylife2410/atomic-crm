import { ExternalLink, Pencil } from "lucide-react";
import { ReferenceField } from "@/components/admin/reference-field";
import { TextField } from "@/components/admin/text-field";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { RecordContextProvider, useCreatePath } from "ra-core";
import { Link } from "react-router";

import type { Website } from "../types";
import { WebsiteKindLabel } from "./WebsiteKindLabel";
import { WebsitePreview } from "./WebsitePreview";

const MOBILE_PREVIEW_SCALE = 0.3;

export const WebsiteCard = ({
  website,
  canEdit,
}: {
  website: Website;
  canEdit: boolean;
}) => {
  const createPath = useCreatePath();
  // On a phone the preview sits beside the details at a smaller size, so a
  // card takes a third of the screen instead of all of it.
  const isMobile = useIsMobile();
  return (
    <RecordContextProvider value={website}>
      <Card className={isMobile ? "py-3" : "py-4"}>
        <CardContent
          className={cn(
            "flex gap-3",
            isMobile ? "flex-row px-3" : "flex-col px-4",
          )}
        >
          <div
            className={cn(
              "flex shrink-0 justify-center rounded-md bg-muted",
              isMobile ? "p-1.5" : "p-3",
            )}
          >
            <WebsitePreview
              url={website.url}
              name={website.name}
              scale={isMobile ? MOBILE_PREVIEW_SCALE : undefined}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <div
                className={cn(
                  "flex gap-2",
                  isMobile
                    ? "flex-col-reverse items-start gap-1"
                    : "items-center justify-between",
                )}
              >
                <h2
                  className={cn(
                    "font-medium",
                    isMobile ? "line-clamp-2 leading-snug" : "truncate",
                  )}
                >
                  {website.name}
                </h2>
                <WebsiteKindLabel kind={website.kind} />
              </div>
              {website.company_id ? (
                <div className="text-sm text-muted-foreground">
                  <ReferenceField
                    source="company_id"
                    reference="companies"
                    link="show"
                  >
                    <TextField source="name" />
                  </ReferenceField>
                </div>
              ) : null}
              {website.description ? (
                <p
                  className={cn(
                    "text-sm text-muted-foreground",
                    isMobile ? "line-clamp-4" : "line-clamp-3",
                  )}
                >
                  {website.description}
                </p>
              ) : null}
            </div>
            <div className="mt-auto flex gap-2">
              <a
                href={website.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: "sm" }), "flex-1")}
              >
                <ExternalLink />
                Open site
              </a>
              {canEdit ? (
                <Link
                  to={createPath({
                    resource: "websites",
                    id: website.id,
                    type: "edit",
                  })}
                  className={buttonVariants({ size: "sm", variant: "outline" })}
                  aria-label={`Edit ${website.name}`}
                >
                  <Pencil />
                </Link>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </RecordContextProvider>
  );
};
