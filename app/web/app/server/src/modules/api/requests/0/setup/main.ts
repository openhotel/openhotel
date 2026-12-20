import { getRequestPath } from "shared/utils/requests.utils.ts";
import { tokenPostRequest } from "./token.request.ts";

export const setupRequests = getRequestPath("/setup", tokenPostRequest);
