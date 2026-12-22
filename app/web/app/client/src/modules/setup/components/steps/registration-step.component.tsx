import React from "react";
import {
  SetupStepProps,
  RegistrationStepForm,
} from "shared/types/setup.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGISTRATION_SETUP_SCHEMA } from "shared/consts/setup.consts.ts";
import { useTranslation } from "react-i18next";
import { SETUP_DEBUG } from "shared/consts/development.consts.ts";
import { RadioComponent } from "shared/components/forms/radio.component";

export const RegistrationStepComponent: React.FC<
  SetupStepProps<RegistrationStepForm>
> = ({ onSubmit, defaultValues, onBack }) => {
  const { t } = useTranslation();

  const { field, handleSubmit } = useAppForm<RegistrationStepForm>({
    resolver: SETUP_DEBUG ? undefined : zodResolver(REGISTRATION_SETUP_SCHEMA),
    mode: "all",
    defaultValues: { mode: "public", ...defaultValues },
  });

  const { error, ...mode } = field("mode");

  return (
    <form
      className="p-card flex gap-6 flex-col"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex gap-3 flex-col">
        <label className="title">{t("setup.steps.registration.title")}</label>
        <label>{t("setup.steps.registration.description")}</label>
        <RadioComponent
          {...mode}
          value="public"
          title={t("setup.steps.registration.mode.public.title")}
          hint={t("setup.steps.registration.mode.public.hint")}
        />
        <RadioComponent
          {...mode}
          value="invitation"
          title={t("setup.steps.registration.mode.invitation.title")}
          hint={t("setup.steps.registration.mode.invitation.hint")}
        />
        <RadioComponent
          {...mode}
          value="disabled"
          title={t("setup.steps.registration.mode.disabled.title")}
          hint={t("setup.steps.registration.mode.disabled.hint")}
        />
      </div>
      <div className="mt-auto flex gap-3 justify-end">
        <ButtonComponent type="button" onClick={onBack}>
          {t("setup.navigation.back")}
        </ButtonComponent>
        <ButtonComponent accent>{t("setup.navigation.next")}</ButtonComponent>
      </div>
    </form>
  );
};
