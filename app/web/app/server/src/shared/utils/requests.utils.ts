import { RequestProps } from "shared/types/request.types.ts";

export const getRequestPath = (
  pathname: string,
  ...requests: RequestProps[]
): RequestProps[] =>
  requests.map((request) => ({
    ...request,
    pathname: request.pathname ? `${pathname}${request.pathname}` : pathname,
  }));
