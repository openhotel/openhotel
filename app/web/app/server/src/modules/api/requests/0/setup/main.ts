import { getRequestPath } from "shared/utils/requests.utils.ts";
import { tokenPostRequest } from "./token.request.ts";
import { captchaGetRequest, captchaPatchRequest } from "./captcha.request.ts";

export const setupRequests = getRequestPath(
  "/setup",
  tokenPostRequest,
  captchaPatchRequest,
  captchaGetRequest
);
