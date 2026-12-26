import { RequestProps } from "shared/types/request.types.ts";
import { getResponse } from "@shared/utils/response.utils.ts";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const mainPostRequest: RequestProps<{}> = {
  method: 'POST',
  pathname: '',
  handler: ({ data }) => {

    
    
    return getResponse(HttpStatusCode.BAD_REQUEST);
  }
}