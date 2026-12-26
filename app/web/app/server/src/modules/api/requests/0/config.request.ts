import { RequestProps } from "shared/types/request.types.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { System } from "modules/system/main.ts";
import { Config } from "@shared/types/config.types.ts";

export const configGetRequest: RequestProps = {
  method: "GET",
  pathname: "/config",
  handler: () => {
    const config: Config = {
      setup: System.setup.setupMode,
      captcha: System.captcha.isEnabled()
        ? {
            url: System.captcha.getUrl()!,
            siteKey: System.captcha.getSiteKey()!,
          }
        : null,
    };

    return getResponse(HttpStatusCode.OK, config);
  },
};
