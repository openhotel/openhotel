import { getRequestPath } from "shared/utils/requests.utils.ts";
import { statusGetRequest } from "./status.request.ts";
import { configGetRequest } from "./config.request.ts";
import { setupRequests } from "./setup/main.ts";

export const v0Requests = getRequestPath(
  "/0",
  statusGetRequest,
  configGetRequest,
  ...setupRequests,
);
