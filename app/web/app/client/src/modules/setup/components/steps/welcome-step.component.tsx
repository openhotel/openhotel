import React, { ChangeEvent, useCallback } from "react";
import { InputComponent } from "shared/components/forms/input.component.tsx";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { SetupStepProps, WelcomeStepForm } from "shared/types/setup.types.ts";
import { useTranslation } from "react-i18next";
import { SelectComponent } from "shared/components/forms/select.component.tsx";
import { useLanguage } from "shared/hooks/language/use-language.tsx";
import { SETUP_DEBUG } from "shared/consts/development.consts";
import { WELCOME_SETUP_SCHEMA } from "shared/consts/setup.consts";
import { useApi } from "shared/hooks/use-api.tsx";
import { useToken } from "shared/hooks/token/use-token.tsx";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const WelcomeStepComponent: React.FC<
  SetupStepProps<WelcomeStepForm>
> = ({ onSubmit, defaultValues }) => {
  const { t, i18n } = useTranslation();
  const { changeLanguage } = useLanguage();
  const { fetch } = useApi();
  const { setToken } = useToken();

  const { field, handleSubmit, setError } = useAppForm<WelcomeStepForm>({
    resolver: SETUP_DEBUG ? undefined : zodResolver(WELCOME_SETUP_SCHEMA),
    mode: "all",
    defaultValues,
  });

  const $onSubmit = useCallback(
    async (data: WelcomeStepForm) => {
      const response = await fetch<{ token: string }, { code: string }>({
        pathname: "/0/setup/token",
        method: "POST",
        body: {
          code: data.code,
        },
      });

      if (response.status !== HttpStatusCode.OK)
        return setError("code", {
          message: "setup.steps.welcome.code.invalid",
        });

      setToken(response.token);
      onSubmit(data);
    },
    [onSubmit, setError, setToken, onSubmit],
  );

  const onChangeLanguage = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      changeLanguage(event.target.value).catch(console.error);
    },
    [changeLanguage],
  );
  return (
    <form
      className="p-card flex gap-6 flex-col"
      onSubmit={handleSubmit($onSubmit)}
    >
      <div className="flex gap-3 flex-col">
        <label className="title">{t("setup.steps.welcome.title")}</label>
        <label>{t("setup.steps.welcome.description")}</label>
        <SelectComponent
          title={t("setup.steps.welcome.language.title")}
          hint={t("setup.steps.welcome.language.hint")}
          className="max-w-100"
          onChange={onChangeLanguage}
          defaultValue={i18n.language}
        >
          <option value="en">English</option>
          <option value="es">Español</option>
        </SelectComponent>
        <InputComponent
          title={t("setup.steps.welcome.code.title")}
          hint={t("setup.steps.welcome.code.hint")}
          placeholder="xxx-xxx-xxx"
          maxLength={11}
          className="max-w-100"
          {...field("code")}
        />
      </div>
      <div className="mt-auto flex gap-3 justify-end">
        <ButtonComponent accent>{t("setup.navigation.next")}</ButtonComponent>
      </div>
    </form>
  );
};
