import { Plus, Presentation } from "lucide-react";
import { ListBase } from "ra-core";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { WebsitePortfolio } from "./WebsitePortfolio";
import { WebsiteCreateSheet } from "./WebsiteSheets";

const SORT = { field: "created_at", order: "DESC" } as const;
// A portfolio is small: load it whole, then search, filter and group in the page.
const PER_PAGE = 500;

export const WebsiteList = () => {
  const navigate = useNavigate();
  return (
    <ListBase perPage={PER_PAGE} sort={SORT}>
      <div className="mt-4 mb-12">
        <WebsitePortfolio
          isMobile={false}
          onCreate={() => navigate("/websites/create")}
          header={({ summary, presentAll }) => (
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                  Websites
                </h1>
                <p className="min-h-5 text-sm text-muted-foreground">
                  {summary}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={presentAll}
                  disabled={!presentAll}
                  aria-label="Present websites"
                >
                  <Presentation />
                  Present
                </Button>
                <Link to="/websites/create" className={buttonVariants()}>
                  <Plus />
                  New website
                </Link>
              </div>
            </div>
          )}
        />
      </div>
    </ListBase>
  );
};

export const WebsiteListMobile = () => {
  const [createOpen, setCreateOpen] = useState(false);
  return (
    <ListBase perPage={PER_PAGE} sort={SORT}>
      <WebsiteCreateSheet open={createOpen} onOpenChange={setCreateOpen} />
      <MobileContent>
        <WebsitePortfolio
          isMobile
          onCreate={() => setCreateOpen(true)}
          header={({ summary, presentAll }) => (
            <>
              <MobileHeader>
                <div className="flex min-w-0 flex-1 items-center gap-1">
                  <h1 className="min-w-0 flex-1 truncate text-xl font-semibold">
                    Websites
                  </h1>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={presentAll}
                    disabled={!presentAll}
                    aria-label="Present websites"
                  >
                    <Presentation />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCreateOpen(true)}
                    aria-label="New website"
                  >
                    <Plus />
                  </Button>
                </div>
              </MobileHeader>
              {summary ? (
                <p className="-mb-3 text-sm text-muted-foreground">{summary}</p>
              ) : null}
            </>
          )}
        />
      </MobileContent>
    </ListBase>
  );
};
