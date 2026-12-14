import React from "react";
import { SetupStepProps, EmailStepForm } from "shared/types/setup.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { EMAIL_SETUP_SCHEMA } from "shared/consts/setup.consts.ts";
import { useTranslation } from "react-i18next";
import { SETUP_DEBUG } from "shared/consts/development.consts.ts";
import { CheckboxComponent } from "shared/components/forms/checkbox-component";

export const RegistrationStepComponent: React.FC<
  SetupStepProps<EmailStepForm>
> = ({ onSubmit, defaultValues, onBack }) => {
  const { t } = useTranslation();

  const { handleSubmit } = useAppForm<EmailStepForm>({
    resolver: SETUP_DEBUG ? undefined : zodResolver(EMAIL_SETUP_SCHEMA),
    mode: "all",
    defaultValues: { ...defaultValues },
  });

  return (
    <form
      className="p-card flex gap-6 flex-col"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex gap-3 flex-col">
        <CheckboxComponent />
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
