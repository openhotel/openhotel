import React, { ReactNode, useCallback, useEffect, useState } from "react";
import { ConfigContext } from "./config.context";
import { useCaptcha } from "../use-captcha.tsx";
import { useApi } from "../use-api.tsx";
import { Config } from "@shared/types/config.types.ts";

type ConfigProps = {
  children: ReactNode;
};

export const ConfigProvider: React.FunctionComponent<ConfigProps> = ({
  children,
}) => {
  const { fetch } = useApi();
  const { init: initCaptcha } = useCaptcha();

  const [config, setConfig] = useState<Config | null>(null);

  const fetchConfig = useCallback(
    () =>
      new Promise<Config>((resolve, reject) =>
        fetch<Config>({
          pathname: "/0/config",
          method: "GET",
        })
          .then(async (response) => {
            setConfig(response);
            if (response.captcha)
              await initCaptcha(response.captcha.url, response.captcha.siteKey);
            resolve(response);
          })
          .catch(reject),
      ),
    [fetch, setConfig, initCaptcha],
  );

  useEffect(() => {
    fetchConfig().catch(console.error);
  }, []);

  return (
    <ConfigContext.Provider
      value={{
        config,
        fetchConfig,
      }}
      children={config ? children : null}
    />
  );
};
