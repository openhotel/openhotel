import { getRequestPath } from "shared/utils/requests.utils.ts";
import { v0Requests } from "./0/main.ts";

export const apiRequests = getRequestPath("", ...v0Requests);
