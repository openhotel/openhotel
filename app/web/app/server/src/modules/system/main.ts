import { api } from "./api.ts";

export const System = (() => {
  const $api = api();

  const load = async () => {
    $api.load();
    console.log("Test");
  };

  return {
    load,

    api: $api,
  };
})();
