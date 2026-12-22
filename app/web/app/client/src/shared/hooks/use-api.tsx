import { useCallback } from "react";
import { useFingerprint } from "./fingerprint/use-fingerprint.tsx";
import { BaseResponse, FetchProps } from "shared/types/api.types.ts";
import { useToken } from "./token/use-token.tsx";
import { useCaptcha } from "./use-captcha.tsx";

export const useApi = () => {
  const { fingerprint } = useFingerprint();
  const { token } = useToken();
  const { solve } = useCaptcha();

  const $fetch = useCallback(
    async <Response = unknown, Body = null>({
      pathname,
      method,
      headers,
      body,
      captcha = false
    }: FetchProps<Body>) => {
      if (!fingerprint) throw new Error("No fignerprint found.");

      const $headers = new Headers();
      $headers.set("X-Device-Fingerprint", fingerprint);

      if (body) $headers.set("content-type", "application/json");
      if (token) $headers.set("Authorization", `Bearer ${token}`);
      if(captcha) {
        const captchaToken = await solve();
        $headers.set('X-Captcha-Token', captchaToken)
      }
      
      if (headers)
        for (const headerKey of Object.keys(headers))
          $headers.set(headerKey, headers.get(headerKey));

      try {
        const response = await fetch(pathname, {
          method,
          headers: $headers,
          body: JSON.stringify(body),
        });
        return (await response.json()) as Response & BaseResponse;
      } catch (e) {
        console.error(e);
        return null;
      }
    },
    [fingerprint, token],
  );

  return {
    fetch: $fetch,
  };
};
