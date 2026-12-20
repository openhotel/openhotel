import { RequestProps } from "shared/types/request.types.ts";
import { System } from "modules/system/main.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const captchaPatchRequest: RequestProps<{
  enabled: boolean;
  url?: string;
  siteKey?: string;
  secretKey?: string;
}> = {
  method: "PATCH",
  pathname: "/captcha",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    await System.setup.setupCaptcha(
      data?.enabled,
      data?.url,
      data?.siteKey,
      data?.secretKey,
    );

    return getResponse(HttpStatusCode.OK);
  },
};

export const captchaGetRequest: RequestProps = {
  method: "GET",
  pathname: "/captcha",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  requiresCaptcha: true,
  handler: async () => {
    return getResponse(HttpStatusCode.OK);
  },
};
