import { RequestProps } from "shared/types/request.types.ts";
import { System } from "modules/system/main.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const emailPatchRequest: RequestProps<{
  enabled: boolean;
  server?: string;
  port?: number;
  user?: string;
  password?: string;
  email?: string
}> = {
  method: "PATCH",
  pathname: "/email",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    await System.setup.setupEmail(
      data?.enabled,
      data?.server,
      data?.port,
      data?.user,
      data?.password,
      data?.email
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
