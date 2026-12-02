import { ListBase } from "ra-core";
import { CreateButton } from "@/components/admin/create-button";
import { List } from "@/components/admin/list";

import { MobileContent } from "../layout/MobileContent";
import MobileHeader from "../layout/MobileHeader";
import { TopToolbar } from "../layout/TopToolbar";
import { WebsiteGrid } from "./WebsiteGrid";

const SORT = { field: "created_at", order: "DESC" } as const;

export const WebsiteList = () => (
  <List
    title={false}
    perPage={100}
    sort={SORT}
    pagination={false}
    actions={
      <TopToolbar>
        <CreateButton label="New website" />
      </TopToolbar>
    }
  >
    <WebsiteGrid canEdit />
  </List>
);

export const WebsiteListMobile = () => (
  <ListBase perPage={100} sort={SORT}>
    <MobileHeader>
      <h1 className="text-xl font-semibold">Websites</h1>
    </MobileHeader>
    <MobileContent>
      <WebsiteGrid canEdit={false} />
    </MobileContent>
  </ListBase>
);
