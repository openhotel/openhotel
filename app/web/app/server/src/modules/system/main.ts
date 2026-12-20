import { SystemProps } from "shared/types/system.types.ts";
import { api } from "../api/main.ts";
import { setup } from "./setup.ts";

export const System = (() => {
  const $setup = setup();
  const $api = api();

  let $version = 'development';
  
  const load = async ({
      version
  }: SystemProps) => {
    $version = version === '__VERSION__' ? $version : version;

    await $setup.load()
    await $api.load();

    //hell
    
  };

  return {
    load,

    setup: $setup,
    api: $api,
  };
})();
