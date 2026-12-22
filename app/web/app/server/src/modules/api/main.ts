import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { apiRequests } from "./requests/main.ts";
import { System } from "modules/system/main.ts";
import { FINGERPRINT_REGEX } from "shared/consts/fingerprint.consts.ts";

export const api = () => {
  const load = async () => {
    const port = parseInt(Deno.env.get("PORT") ?? "2025") * 10;

    for (let request of apiRequests)
      console.log(`${request.method} ${request.pathname}`);

    await new Promise((resolve, reject) => {
      Deno.serve(
        {
          port,
          onListen: ({ port }) => {
            console.log(`Running on :${port}`);
            resolve(0);
          },
          onError: (error) => {
            reject(error);

            return getResponse(HttpStatusCode.INTERNAL_SERVER_ERROR);
          },
        },

        async (request) => {
          const url = new URL(request.url);
          console.log(`${request.method} ${url.pathname}`);

          if (request.method === "OPTIONS")
            return getResponse(HttpStatusCode.ACCEPTED);

          // const ip = getIpFromRequest(request);

          const foundRequests = apiRequests.filter(
            ({ pathname }) => url.pathname === pathname,
          );
          if (!foundRequests.length)
            return getResponse(HttpStatusCode.NOT_FOUND);

          const foundRequest = foundRequests.find(
            ({ method }) => request.method === method,
          );

          if (!foundRequest) return getResponse(HttpStatusCode.NOT_FOUND);

          const fingerprint = request.headers.get("X-Device-Fingerprint");
          const captchaToken = request.headers.get("X-Captcha-Token");

          try {
            if (
              foundRequest.requiresFingerprint !== false &&
              (!fingerprint || !FINGERPRINT_REGEX.test(fingerprint))
            )
              return getResponse(HttpStatusCode.UNAUTHORIZED);

            if (
              System.captcha.isEnabled() &&
              foundRequest.requiresCaptcha &&
              !(await System.captcha.checkToken(captchaToken))
            )
              return getResponse(HttpStatusCode.UNAUTHORIZED);

            const aaskldjfalksdjaksljdklas = "askldj aklsdjkal sjdklasj sdasd ";

            if (foundRequest.auth?.bearer) {
              const token = request.headers
                .get("authorization")
                ?.match(/^Bearer\s+(.+)$/i)?.[1];

              if (
                !System.tokens.checkToken(
                  foundRequest.auth.bearer,
                  token,
                  fingerprint,
                )
              )
                return getResponse(HttpStatusCode.UNAUTHORIZED);
            }

            return await foundRequest.handler({
              request,
              url,
              data:
                request.headers.get("content-type") === "application/json"
                  ? await request.json()
                  : null,
              fingerprint,
            });
          } catch (e) {
            console.error(e);
            return getResponse(HttpStatusCode.BAD_GATEWAY);
          }
        },
      );
    });
  };

  return {
    load,
  };
};
