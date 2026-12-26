import { RequestProps } from "shared/types/request.types.ts";
import { System } from "modules/system/main.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { type CaptchaSetup } from "shared/types/setup.types.ts";

export const captchaPatchRequest: RequestProps<CaptchaSetup> = {
  method: "PATCH",
  pathname: "/captcha",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    if(!data) return getResponse(HttpStatusCode.BAD_REQUEST);
    
    await System.setup.setupCaptcha(data);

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
