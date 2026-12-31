import React, { lazy } from "react";
import { z } from "zod";
import type { SetupStepProps, Step } from "shared/types/setup.types.ts";
import {
  PASSWORD_REGEX,
  USERNAME_REGEX,
} from "@shared/consts/account.consts.ts";

export const SETUP_PATH = "/setup";

const WelcomeStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/welcome-step.component.tsx").then(
    (m) => ({
      default: m.WelcomeStepComponent,
    }),
  ),
);

const ModeStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/mode-step.component.tsx").then(
    (m) => ({
      default: m.ModeStepComponent,
    }),
  ),
);

const AdminStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/admin-step.component.tsx").then(
    (m) => ({
      default: m.AdminStepComponent,
    }),
  ),
);

const CaptchaStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/captcha-step.component.tsx").then(
    (m) => ({
      default: m.CaptchaStepComponent,
    }),
  ),
);

const AssetsStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/assets-step.component.tsx").then(
    (m) => ({
      default: m.AssetsStepComponent,
    }),
  ),
);

const EmailStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/email-step.component.tsx").then(
    (m) => ({
      default: m.EmailStepComponent,
    }),
  ),
);

const HotelStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/hotel-step.component.tsx").then(
    (m) => ({
      default: m.HotelStepComponent,
    }),
  ),
);

const ReviewStepComponent: React.ComponentType<SetupStepProps> = lazy(() =>
  import("modules/setup/components/steps/review-step.component.tsx").then(
    (m) => ({
      default: m.ReviewStepComponent,
    }),
  ),
);

const RegistrationStepComponent: React.ComponentType<SetupStepProps> = lazy(
  () =>
    import("modules/setup/components/steps/registration-step.component.tsx").then(
      (m) => ({
        default: m.RegistrationStepComponent,
      }),
    ),
);

const ManagedNetworkStepComponent: React.ComponentType<SetupStepProps> = lazy(
  () =>
    import("modules/setup/components/steps/managed/managed-network-step.component.tsx").then(
      (m) => ({
        default: m.ManagedNetworkStepComponent,
      }),
    ),
);

const ManagedLicenseStepComponent: React.ComponentType<SetupStepProps> = lazy(
  () =>
    import("modules/setup/components/steps/managed/managed-license-step.component.tsx").then(
      (m) => ({
        default: m.ManagedLicenseStepComponent,
      }),
    ),
);

const ManagedAdminStepComponent: React.ComponentType<SetupStepProps> = lazy(
  () =>
    import("modules/setup/components/steps/managed/managed-admin-step.component.tsx").then(
      (m) => ({
        default: m.ManagedAdminStepComponent,
      }),
    ),
);

const NetworkConfigStepComponent: React.ComponentType<SetupStepProps> = lazy(
  () =>
    import("modules/setup/components/steps/network/network-config-step.component.tsx").then(
      (m) => ({
        default: m.NetworkConfigStepComponent,
      }),
    ),
);

export const WELCOME_SETUP_SCHEMA = z.object({
  code: z
    .string()
    .regex(
      /^[a-z0-9]{3}-[a-z0-9]{3}-[a-z0-9]{3}$/i,
      "setup.steps.welcome.code.error",
    ),
});

export const MODE_SETUP_SCHEMA = z.object({
  mode: z.enum(
    ["managed", "standalone", "network"],
    "setup.steps.mode.mode.error",
  ),
});

export const REGISTRATION_SETUP_SCHEMA = z.object({
  mode: z.enum(
    ["public", "invitation", "disabled"],
    "setup.steps.registration.mode.error",
  ),
});

export const ADMIN_SETUP_SCHEMA = z.object({
  username: z
    .string()
    .regex(USERNAME_REGEX, "setup.steps.admin.username.error"),
  email: z.email("setup.steps.admin.email.error"),
  password: z
    .string()
    .regex(PASSWORD_REGEX, "setup.steps.admin.password.error"),
  // repeat_password: z.string(),
});
// .refine((data) => data.password === data.repeat_password, {
//   path: ["repeat_password"],
//   message: "setup.steps.admin.repeat_password.error",
// });

export const CAPTCHA_SETUP_SCHEMA = z
  .object({
    enabled: z.boolean(),
    url: z.string(),
    key: z.string(),
    secret: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.enabled) return;

    if (!z.url().safeParse(data.url).success) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "setup.steps.captcha.url.error",
      });
    }

    if (!data.key.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["key"],
        message: "setup.steps.captcha.key.error",
      });
    }

    if (!data.secret.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["secret"],
        message: "setup.steps.captcha.secret.error",
      });
    }
  });

export const S3_ASSETS_SETUP_SCHEMA = z
  .object({
    enabled: z.boolean(),
    bucket: z.string(),
    accessKey: z.string(),
    secretKey: z.string(),
    endPoint: z.string(),
    region: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.enabled) return;

    if (!data.bucket.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["bucket"],
        message: "setup.steps.assets.bucket.error",
      });
    }

    if (!data.accessKey.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["accessKey"],
        message: "setup.steps.assets.access_key.error",
      });
    }

    if (!data.secretKey.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["secretKey"],
        message: "setup.steps.assets.secret_key.error",
      });
    }

    if (!z.url().safeParse(data.endPoint).success) {
      ctx.addIssue({
        code: "custom",
        path: ["endPoint"],
        message: "setup.steps.assets.end_point.error",
      });
    }

    if (!data.region.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["region"],
        message: "setup.steps.assets.region.error",
      });
    }
  });

export const EMAIL_SETUP_SCHEMA = z
  .object({
    enabled: z.boolean(),
    server: z.string(),
    port: z.coerce.number<number>(),
    user: z.string(),
    password: z.string(),
    email: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.enabled) return;

    if (!data.server.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["server"],
        message: "setup.steps.email.server.error",
      });
    }

    if (!data.port || data.port <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["port"],
        message: "setup.steps.email.port.error",
      });
    }

    if (!data.user.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["user"],
        message: "setup.steps.email.user.error",
      });
    }

    if (!z.email().safeParse(data.email).success) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "setup.steps.email.email.error",
      });
    }

    if (!data.password.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "setup.steps.email.password.error",
      });
    }
  });

export const NETWORK_CONFIG_SETUP_SCHEMA = z.object({
  name: z.string(),
});

export const HOTEL_SETUP_SCHEMA = z.object({
  name: z.string(),
  description: z.string(),
  website: z.url(),
  client: z.url(),
});

export const MANAGED_NETWORK_SETUP_SCHEMA = z.object({
  network: z.url(),
});

export const MANAGED_LICENSE_SETUP_SCHEMA = z.object({
  license: z.string(),
});

export const MANAGED_ADMIN_SETUP_SCHEMA = z.object({
  accountId: z.string(),
});

export const MANAGED_SETUP_STEPS = [
  {
    key: "managed_network",
    label: "setup.steps.managed_network.label",
    render: ManagedNetworkStepComponent,
    schema: MANAGED_NETWORK_SETUP_SCHEMA,
  },
  {
    key: "managed_license",
    label: "setup.steps.managed_license.label",
    render: ManagedLicenseStepComponent,
    schema: MANAGED_LICENSE_SETUP_SCHEMA,
  },
  {
    key: "managed_admin",
    label: "setup.steps.managed_admin.label",
    render: ManagedAdminStepComponent,
    schema: MANAGED_ADMIN_SETUP_SCHEMA,
  },
] as const satisfies readonly Step[];

export const STANDALONE_SETUP_STEPS = [
  {
    key: "admin",
    label: "setup.steps.admin.label",
    render: AdminStepComponent,
    schema: ADMIN_SETUP_SCHEMA,
  },
  {
    key: "email",
    label: "setup.steps.email.label",
    render: EmailStepComponent,
    schema: EMAIL_SETUP_SCHEMA,
  },
  {
    key: "registration",
    label: "setup.steps.registration.label",
    render: RegistrationStepComponent,
  },
] as const satisfies readonly Step[];

export const NETWORK_SETUP_STEPS = [
  {
    key: "network_config",
    label: "setup.steps.network_config.label",
    render: NetworkConfigStepComponent,
    schema: NETWORK_CONFIG_SETUP_SCHEMA,
  },
  {
    key: "admin",
    label: "setup.steps.admin.label",
    render: AdminStepComponent,
    schema: ADMIN_SETUP_SCHEMA,
  },
  {
    key: "email",
    label: "setup.steps.email.label",
    render: EmailStepComponent,
    schema: EMAIL_SETUP_SCHEMA,
  },
  {
    key: "registration",
    label: "setup.steps.registration.label",
    render: RegistrationStepComponent,
  },
] as const satisfies readonly Step[];

export const SETUP_STEPS = [
  {
    key: "welcome",
    label: "setup.steps.welcome.label",
    render: WelcomeStepComponent,
    schema: WELCOME_SETUP_SCHEMA,
  },
  {
    key: "captcha",
    label: "setup.steps.captcha.label",
    render: CaptchaStepComponent,
    schema: CAPTCHA_SETUP_SCHEMA,
  },
  {
    key: "assets",
    label: "setup.steps.assets.label",
    render: AssetsStepComponent,
    schema: S3_ASSETS_SETUP_SCHEMA,
  },
  {
    key: "hotel",
    label: "setup.steps.hotel.label",
    render: HotelStepComponent,
    schema: HOTEL_SETUP_SCHEMA,
  },
  {
    key: "mode",
    label: "setup.steps.mode.label",
    render: ModeStepComponent,
    schema: MODE_SETUP_SCHEMA,
  },
  {
    key: "managed",
    label: "setup.steps.managed.label",
    when: (data) => data.mode?.mode === "managed",
    steps: MANAGED_SETUP_STEPS,
  },
  {
    key: "standalone",
    label: "setup.steps.standalone.label",
    when: (data) => data.mode?.mode === "standalone",
    steps: STANDALONE_SETUP_STEPS,
  },
  {
    key: "network",
    label: "setup.steps.network.label",
    when: (data) => data.mode?.mode === "network",
    steps: NETWORK_SETUP_STEPS,
  },
  {
    key: "review",
    label: "setup.steps.review.label",
    render: ReviewStepComponent,
  },
] as const satisfies readonly Step[];
