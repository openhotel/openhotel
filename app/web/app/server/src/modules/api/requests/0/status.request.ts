import { RequestProps } from "shared/types/request.types.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const statusGetRequest: RequestProps = {
  method: "GET",
  pathname: "/status",
  requiresFingerprint: false,
  handler: () => {
    return getResponse(HttpStatusCode.OK);
  },
};
