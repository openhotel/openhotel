export type CaptchaSetup = {
  enabled?: boolean;
  url: string;
  siteKey: string;
  secretKey: string;
};

export type EmailSetup = {
  enabled?: boolean;
  server: string;
  port: number;
  user: string;
  password: string;
  email: string;
};

export type WelcomeSetup = {
  code: string;
};

export type HotelSetup = {
  name: string;
  description: string;
  website: string;
  client: string;
};

export type ModeSetup = {
  mode: "standalone" | "managed" | "network";
};

export type S3Setup = {
  enabled?: boolean;
  bucket: string,
  accessKey: string,
  secretKey: string,
  endPoint: string;
  region: string;
}

export type AdminSetup = {
  username: string;
  email: string;
  password: string;
};

export type CoreSetup = {
  welcome: WelcomeSetup;
  captcha: CaptchaSetup;
  hotel: HotelSetup;
  assets: S3Setup,
}

export type StandaloneSetup = CoreSetup & {
  mode: {
    mode: "standalone";
  };
  backups: S3Setup
};

export type ManagedSetup = CoreSetup & {
  mode: {
    mode: "managed";
  };
};

export type NetworkSetup = CoreSetup & {
  mode: {
    mode: "network";
  };
  backups: S3Setup
};

export type Setup = StandaloneSetup | ManagedSetup | NetworkSetup;
