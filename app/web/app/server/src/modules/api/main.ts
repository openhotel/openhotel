import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { apiRequests } from "./requests/main.ts";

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

          let response = getResponse(HttpStatusCode.BAD_GATEWAY);
          try {
            response = await foundRequest.handler({
              request,
              url,
              data:
                request.headers.get("accept") === "application/json"
                  ? await request.json()
                  : null,
              account: null,
            });
          } catch (e) {
            console.error(e);
          } finally {
            return response;
          }
        },
      );
    });
  };

  return {
    load,
  };
};
