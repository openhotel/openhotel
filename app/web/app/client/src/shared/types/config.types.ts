export type Config = {
  setup: boolean;
  captcha?: {
    url: string;
    siteKey: string;
  } | null;
};
