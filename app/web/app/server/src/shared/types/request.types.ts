import { AuthTokenPrefix } from "shared/enums/token.enums.ts";

export type RequestAccess = "public" | "setup" | "token";

export type BaseRequestHandlerProps<Data> = {
  request: Request;
  url: URL;
  fingerprint?: string | null | undefined;
  data?: Data;
};

export type BaseResponse = Response | Promise<Response>;

export type PublicRequestHandler<Data> = (
  props: BaseRequestHandlerProps<Data>,
) => BaseResponse;

export type SetupRequestHandler<Data> = (
  props: BaseRequestHandlerProps<Data>,
) => BaseResponse;

export type BaseRequestProps = {
  pathname?: string;
  method: string;
  auth?: {
    bearer?: AuthTokenPrefix;
  };
  requiresFingerprint?: boolean;
  requiresCaptcha?: boolean;
};

export type RequestProps<Data extends unknown = unknown> = BaseRequestProps & {
  handler: PublicRequestHandler<Data>;
};
