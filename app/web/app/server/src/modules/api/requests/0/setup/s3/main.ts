import { getRequestPath } from "shared/utils/requests.utils.ts";
import { assetsPutRequest, assetsPatchRequest } from "./assets.request.ts";

export const s3Requests = getRequestPath(
  "/s3",
  assetsPatchRequest,
  assetsPutRequest,
);
