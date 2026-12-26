export type ConfigProps<ConfigTypes> = {
  defaults: ConfigTypes;
  values?: ConfigTypes;
  fileName?: string;
  pathName?: string;
};

export type Config = {
  setup: boolean;
  captcha?: {
    url: string;
    siteKey: string;
  } | null;
};
