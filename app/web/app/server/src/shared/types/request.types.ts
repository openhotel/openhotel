import { Account } from "./account.types.ts";

export type RequestAccess = "public" | "setup" | "token";

export type BaseRequestHandlerProps<Data>= {
  request: Request;
  url: URL;
  data?: Data
};

export type BaseResponse = Response | Promise<Response>;

export type PublicRequestHandler<Data> = (
  props: BaseRequestHandlerProps<Data>,
) => BaseResponse;

export type SetupRequestHandler<Data> = (
  props: BaseRequestHandlerProps<Data>,
) => BaseResponse;

export type TokenRequestHandler<Data> = (
  props: BaseRequestHandlerProps<Data> & { account: Account },
) => BaseResponse;

export type BaseRequestProps  = {
  pathname?: string;
  method: string;
};

export type RequestProps<Data extends any = any>  =
  | (BaseRequestProps & { access?: "public"; handler: PublicRequestHandler<Data> })
  | (BaseRequestProps & { access: "setup"; handler: SetupRequestHandler<Data> })
  | (BaseRequestProps & { access: "token"; handler: TokenRequestHandler<Data> });
