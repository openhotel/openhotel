import { SystemProps } from "shared/types/system.types.ts";
import { api } from "../api/main.ts";
import { setup } from "./setup.ts";
import { tokens } from "./tokens.ts";
import { captcha } from "./captcha.ts";
import { email } from "./email.ts";
import { assets } from "./assets.ts";

export const System = (() => {
  const $captcha = captcha();
  const $tokens = tokens();
  const $setup = setup();
  const $api = api();
  const $email = email();
  const $assets = assets();

  let $version = "development";

  const load = async ({ version }: SystemProps) => {
    $version = version === "__VERSION__" ? $version : version;

    await $assets.load();
    await $email.load();
    await $captcha.load();
    await $setup.load();
    await $api.load();

    //hell
  };

  const isDevelopment = () => System.version === "development";

  return {
    load,

    get version() {
      return $version;
    },
    isDevelopment,

    captcha: $captcha,
    tokens: $tokens,
    setup: $setup,
    api: $api,
    email: $email,
    assets: $assets
  };
})();
