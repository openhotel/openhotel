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
  email?: string;
}> = {
  method: "PATCH",
  pathname: "/email",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    try {
      await System.setup.setupEmail(
        data?.enabled,
        data?.server,
        data?.port,
        data?.user,
        data?.password,
        data?.email,
      );
      await System.email.loadTransporter();
    } catch (e) {
      console.error(e);
      return getResponse(HttpStatusCode.INTERNAL_SERVER_ERROR);
    }

    return getResponse(HttpStatusCode.OK);
  },
};

export const emailGetRequest: RequestProps<{ email: string }> = {
  method: "POST",
  pathname: "/email",
  auth: {
    bearer: AuthTokenPrefix.SETUP,
  },
  handler: async ({ data }) => {
    if (!data?.email) return getResponse(HttpStatusCode.BAD_REQUEST);

    try {
      await System.email.sendRaw({
        to: data.email,
        mail: {
          subject: "Setup email testing",
          html: "<b>This a test email to check everything works.</b>",
          text: "This a test email to check everything works.",
        },
      });
    } catch (e) {
      console.error(e);
      return getResponse(HttpStatusCode.INTERNAL_SERVER_ERROR);
    }

    return getResponse(HttpStatusCode.OK);
  },
};
