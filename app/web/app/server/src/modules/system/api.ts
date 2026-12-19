import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";
import { getIpFromRequest } from "@shared/utils/ip.utils.ts";

export const api = () => {
  const load = () => {
    const port = Deno.env.get("PORT") ?? "2020";

    Deno.serve(
      {
        port: parseInt(port),
        onListen: ({ hostname, port }) => {
          console.log(`Running on :${port}`);
        },
      },
      async (request, connInfo) => {
        const ip = getIpFromRequest(request);

        
        
        return getResponse(HttpStatusCode.NOT_FOUND);
      },
    );
  };

  return {
    load,
  };
};
