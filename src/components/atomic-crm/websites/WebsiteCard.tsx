import { ExternalLink, Pencil } from "lucide-react";
import { ReferenceField } from "@/components/admin/reference-field";
import { TextField } from "@/components/admin/text-field";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RecordContextProvider, useCreatePath } from "ra-core";
import { Link } from "react-router";

import type { Website } from "../types";
import { WebsiteKindLabel } from "./WebsiteKindLabel";
import { WebsitePreview } from "./WebsitePreview";

export const WebsiteCard = ({
  website,
  canEdit,
}: {
  website: Website;
  canEdit: boolean;
}) => {
  const createPath = useCreatePath();
  return (
    <RecordContextProvider value={website}>
      <Card className="py-4">
        <CardContent className="flex flex-col gap-3 px-4">
          <div className="flex justify-center rounded-md bg-muted p-3">
            <WebsitePreview url={website.url} name={website.name} />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-medium truncate">{website.name}</h2>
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
              <p className="text-sm text-muted-foreground line-clamp-3">
                {website.description}
              </p>
            ) : null}
          </div>
          <div className="flex gap-2">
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
        </CardContent>
      </Card>
    </RecordContextProvider>
  );
};
