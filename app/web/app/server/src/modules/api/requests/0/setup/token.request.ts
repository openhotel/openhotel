import { RequestProps } from "shared/types/request.types.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { System } from "modules/system/main.ts";

export const tokenPostRequest: RequestProps<{ code: string }> = {
  method: "POST",
  pathname: "/token",
  handler: ({ data, fingerprint }) => {
    if (!data?.code) return getResponse(HttpStatusCode.UNAUTHORIZED);

    try {
      const token = System.setup.generateToken(data.code, fingerprint!);
      return getResponse(HttpStatusCode.OK, {
        token,
      });
      
    } catch {
      return getResponse(HttpStatusCode.UNAUTHORIZED);
    }
  },
};
