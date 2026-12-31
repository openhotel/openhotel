import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export type FetchProps<Body = unknown> = {
  pathname: string;
  method?: string;
  headers?: Headers;
  body?: Body;
  captcha?: boolean;
};

export type BaseResponse = {
  status: HttpStatusCode;
};
