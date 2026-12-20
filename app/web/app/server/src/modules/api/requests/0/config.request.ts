import { RequestProps } from "shared/types/request.types.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { System } from "modules/system/main.ts";

export const configGetRequest: RequestProps = {
  method: "GET",
  pathname: "/config",
  handler: () => {
    return getResponse(HttpStatusCode.OK, {
      setup: System.setup.setupMode,
      captcha: System.captcha.isEnabled() ?{
        url: System.captcha.getUrl(),
        siteKey: System.captcha.getSiteKey()
      } : null
    });
  },
};
