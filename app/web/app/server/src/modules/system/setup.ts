import { getSetupCode } from "shared/utils/setup.utils.ts";
import { AuthTokenPrefix } from "shared/enums/token.enums.ts";
import { System } from "./main.ts";
import { setEnvVariable } from "shared/utils/env.utils.ts";
import {
  S3Setup,
  Setup,
  type CaptchaSetup,
  type EmailSetup,
} from "shared/types/setup.types.ts";

export const setup = () => {
  let $code: string | null = getSetupCode();

  let $setupHashedToken: string | null = null;
  let $setupFingerprint: string | null = null;

  let setupMode: boolean = true;

  const load = async () => {
    if (System.isDevelopment()) $code = "000-000-000";

    //TODO check if {setupMode} is true/false
    if (setupMode) {
      console.log(`Setup Code ### ${$code} ### Do not share it!`);
    }
  };

  const generateToken = (code: string, fingerprint: string) => {
    if (code !== $code) throw new Error("Incorrect setup code");
    const { token, hashedToken } = System.tokens.createToken(
      AuthTokenPrefix.SETUP,
    );
    $setupFingerprint = fingerprint;
    $setupHashedToken = hashedToken;
    return token;
  };

  const setupCaptcha = async ({
    enabled,
    url = "",
    siteKey = "",
    secretKey = "",
  }: CaptchaSetup) => {
    await setEnvVariable("CAPTCHA_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("CAPTCHA_URL", url);
    await setEnvVariable("CAPTCHA_SITE_KEY", siteKey);
    await setEnvVariable("CAPTCHA_SECRET_KEY", secretKey);
  };

  const setupEmail = async ({
    enabled,
    server = "",
    port = 465,
    user = "",
    password = "",
    email = "",
  }: EmailSetup) => {
    await setEnvVariable("EMAIL_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("EMAIL_SERVER", server);
    await setEnvVariable("EMAIL_PORT", port + "");
    await setEnvVariable("EMAIL_USER", user);
    await setEnvVariable("EMAIL_PASSWORD", password);
    await setEnvVariable("EMAIL_FROM", email);
  };

  const setupS3Backups = async ({
    enabled,
    accessKey,
    secretKey,
    bucket,
    endPoint,
    region
  }: S3Setup) => {
    await setEnvVariable("S3_BACKUPS_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("S3_BACKUPS_ACCESS_KEY", accessKey);
    await setEnvVariable("S3_BACKUPS_SECRET_KEY", secretKey);
    await setEnvVariable("S3_BACKUPS_BUCKET", bucket);
    await setEnvVariable("S3_BACKUPS_END_POINT", endPoint);
    await setEnvVariable("S3_BACKUPS_REGION", region);
  };

  const setupS3Assets = async ({
    enabled,
    accessKey,
    secretKey,
    bucket,
    endPoint,
    region
  }: S3Setup) => {
    await setEnvVariable("S3_ASSETS_ENABLED", enabled ? "true" : "false");
    await setEnvVariable("S3_ASSETS_ACCESS_KEY", accessKey);
    await setEnvVariable("S3_ASSETS_SECRET_KEY", secretKey);
    await setEnvVariable("S3_ASSETS_BUCKET", bucket);
    await setEnvVariable("S3_ASSETS_END_POINT", endPoint);
    await setEnvVariable("S3_ASSETS_REGION", region);
  };

  const setup = async ({ welcome, captcha, assets }: Setup) => {
    if (welcome.code !== $code) throw new Error("Incorrect setup code");

    await setupCaptcha(captcha);
    await setupS3Assets(assets);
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
    setupEmail,
    setupS3Backups,
    setupS3Assets,
    setup,
  };
};
