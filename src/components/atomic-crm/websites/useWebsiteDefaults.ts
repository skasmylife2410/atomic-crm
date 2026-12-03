import { useGetIdentity } from "ra-core";

import { DEFAULT_WEBSITE_STATUS } from "./websiteStatuses";

export const useWebsiteDefaults = () => {
  const { identity } = useGetIdentity();
  return {
    kind: "sample",
    status: DEFAULT_WEBSITE_STATUS,
    sales_id: identity?.id,
  };
};
