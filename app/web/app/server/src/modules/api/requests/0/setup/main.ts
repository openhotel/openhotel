import { getRequestPath } from "shared/utils/requests.utils.ts";
import { tokenPostRequest } from "./token.request.ts";
import { captchaGetRequest, captchaPatchRequest } from "./captcha.request.ts";
import { emailGetRequest, emailPatchRequest } from "./email.request.ts";
import { mainPostRequest } from "./main.request.ts";
import { s3Requests } from "./s3/main.ts";

export const setupRequests = getRequestPath(
  "/setup",
  mainPostRequest,
  tokenPostRequest,
  captchaPatchRequest,
  captchaGetRequest,
  emailPatchRequest,
  emailGetRequest,
  ...s3Requests,
);
