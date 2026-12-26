import React from "react";
import { z, ZodObject } from "zod";
import {
  ADMIN_SETUP_SCHEMA,
  CAPTCHA_SETUP_SCHEMA,
  EMAIL_SETUP_SCHEMA,
  HOTEL_SETUP_SCHEMA,
  MANAGED_ADMIN_SETUP_SCHEMA,
  MANAGED_LICENSE_SETUP_SCHEMA,
  MANAGED_NETWORK_SETUP_SCHEMA,
  MODE_SETUP_SCHEMA,
  NETWORK_CONFIG_SETUP_SCHEMA,
  REGISTRATION_SETUP_SCHEMA,
  SETUP_STEPS,
  WELCOME_SETUP_SCHEMA,
type S3_ASSETS_SETUP_SCHEMA,
} from "shared/consts/setup.consts.ts";

export type SetupStepProps<StepData = any> = {
  setupData?: Partial<SetupFormData>;
  defaultValues?: StepData;
  onSubmit: (data: StepData) => void;
  onChange?: (data: Partial<StepData>) => void;
  onBack?: () => void;
};

export type Step = {
  key: string;
  label: string;
  steps?: readonly Step[];
  render?: React.ComponentType<SetupStepProps>;
  when?: (data: any) => boolean;
  schema?: ZodObject;
};

export type LeafStep = {
  step: Step;
  path: string;
};

type LeafStepOf<S> = S extends { steps: readonly (infer C)[] }
  ? LeafStepOf<C>
  : S;

export type SetupData<T extends readonly Step[]> = {
  [
    S in LeafStepOf<T[number]> as S extends {
      schema: ZodObject;
      key: infer K extends string;
    }
      ? K
      : never
  ]: S extends { schema: infer Z extends ZodObject } ? z.infer<Z> : never;
};

export type SetupFormData = SetupData<typeof SETUP_STEPS>;

export type WelcomeStepForm = z.infer<typeof WELCOME_SETUP_SCHEMA>;
export type ModeStepForm = z.infer<typeof MODE_SETUP_SCHEMA>;
export type RegistrationStepForm = z.infer<typeof REGISTRATION_SETUP_SCHEMA>;
export type AdminStepForm = z.infer<typeof ADMIN_SETUP_SCHEMA>;
export type CaptchaStepForm = z.infer<typeof CAPTCHA_SETUP_SCHEMA>;
export type S3AssetsStepForm = z.infer<typeof S3_ASSETS_SETUP_SCHEMA>;
export type EmailStepForm = z.infer<typeof EMAIL_SETUP_SCHEMA>;
export type HotelStepForm = z.infer<typeof HOTEL_SETUP_SCHEMA>;
export type ManagedNetworkStepForm = z.infer<
  typeof MANAGED_NETWORK_SETUP_SCHEMA
>;
export type ManagedLicenseStepForm = z.infer<
  typeof MANAGED_LICENSE_SETUP_SCHEMA
>;
export type ManagedAdminStepForm = z.infer<typeof MANAGED_ADMIN_SETUP_SCHEMA>;
export type NetworkConfigStepForm = z.infer<typeof NETWORK_CONFIG_SETUP_SCHEMA>;
