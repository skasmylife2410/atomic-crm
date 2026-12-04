import { useGetList } from "ra-core";

import type { Task } from "../types";

/** Every open follow-up, any business or contact, soonest first. */
export const useOpenTasks = () =>
  useGetList<Task>("tasks", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "due_date", order: "ASC" },
    filter: { "done_date@is": null },
  });
