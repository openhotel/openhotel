import { getSetupCode } from "shared/utils/setup.utils.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { System } from "./main.ts";
import { setEnvVariable } from "shared/utils/env.utils.ts";

export const setup = () => {
  let $code: string | null = getSetupCode();

  let $setupHashedToken: string | null = null;
  let $setupFingerprint: string | null = null;

  let setupMode: boolean = true;

  const load = async () => {
    if(System.isDevelopment())
      $code = '000-000-000'
    
    //TODO check if {setupMode} is true/false
    if (setupMode) {
      console.log(`Setup Code ### ${$code} ### Do not share it!`);
    }
  };

  const generateToken = (code: string, fingerprint:string) => {
    if (code !== $code) throw new Error();
    const { token, hashedToken } = System.tokens.createToken(
      AuthTokenPrefix.SETUP,
    );
    $setupFingerprint = fingerprint;
    $setupHashedToken = hashedToken;
    return token;
  };

  const setupCaptcha = async (
    enabled?: boolean,
    url: string = "",
    siteKey: string = "",
    secretKey: string = "",
  ) => {
    await setEnvVariable("CAPTCHA_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("CAPTCHA_URL", url);
    await setEnvVariable("CAPTCHA_SITE_KEY", siteKey);
    await setEnvVariable("CAPTCHA_SECRET_KEY", secretKey);
  };

  const setupEmail = async (
    enabled?: boolean,
    server: string = "",
    port: number = 465,
    user: string = "",
    password: string = '',
    email: string = ''
  ) => {
    await setEnvVariable("EMAIL_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("EMAIL_SERVER", server);
    await setEnvVariable("EMAIL_PORT", port + '');
    await setEnvVariable("EMAIL_USER", user);
    await setEnvVariable("EMAIL_PASSWORD", password);
    await setEnvVariable("EMAIL_FROM", email);
  };

  return {
    get setupMode() {
      return setupMode;
    },
    get hashedToken() {
      return $setupHashedToken;
    },
    get fingerprint() {
      return $setupFingerprint;
    },

    load,
    generateToken,
    setupCaptcha,
    setupEmail
  };
};
