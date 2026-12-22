import React from "react";
import { Outlet } from "react-router";
import { RouterComponent } from "modules/application/components/router.component.tsx";
import { LanguageProvider } from "shared/hooks/language/language.provider.tsx";
import { FingerprintProvider } from "shared/hooks/fingerprint/fingerprint.provider.tsx";
import { TokenProvider } from "shared/hooks/token/token.provider.tsx";
import { ConfigProvider } from "shared/hooks/config/config.provider.tsx";

export const ApplicationComponent = () => {
  return (
    <FingerprintProvider>
      <TokenProvider>
        <ConfigProvider>
          <LanguageProvider>
            <RouterComponent>
              <Outlet />
            </RouterComponent>
          </LanguageProvider>
        </ConfigProvider>
      </TokenProvider>
    </FingerprintProvider>
  );
};
