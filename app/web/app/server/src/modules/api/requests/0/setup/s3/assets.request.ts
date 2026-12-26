import { RequestProps } from "shared/types/request.types.ts";
import { System } from "modules/system/main.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { type S3Setup } from "shared/types/setup.types.ts";

export const assetsPatchRequest: RequestProps<S3Setup> = {
  method: "PATCH",
  pathname: "/assets",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    if (!data) return getResponse(HttpStatusCode.BAD_REQUEST);

    await System.setup.setupS3Assets(data);

    return getResponse(HttpStatusCode.OK);
  },
};

export const assetsPutRequest: RequestProps = {
  method: "GET",
  pathname: "/assets",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async () => {
    const validAccess = await System.assets.checkPublicReadAccess();

    if (!validAccess) return getResponse(HttpStatusCode.BAD_GATEWAY);

    return getResponse(HttpStatusCode.OK);
  },
};
