import React, { useCallback, useState } from "react";
import { SetupStepProps, CaptchaStepForm } from "shared/types/setup.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { CAPTCHA_SETUP_SCHEMA } from "shared/consts/setup.consts.ts";
import { useTranslation } from "react-i18next";
import { InputComponent } from "shared/components/forms/input.component.tsx";
import { SETUP_DEBUG } from "shared/consts/development.consts.ts";
import { CheckboxComponent } from "shared/components/forms/checkbox-component.tsx";
import { getRandomNumber } from "@shared/utils/random.utils.ts";
import { LabelComponent } from "shared/components/label.component.tsx";
import { useApi } from "shared/hooks/use-api.tsx";
import { useConfig } from "shared/hooks/config/use-config.tsx";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const CaptchaStepComponent: React.FC<
  SetupStepProps<CaptchaStepForm>
> = ({ onSubmit, defaultValues, onBack }) => {
  const { t } = useTranslation();
  const { fetch } = useApi();
  const { fetchConfig, config } = useConfig();

  const [checkStatus, setCheckStatus] = useState<
    "unchecked" | "reachable" | "not_reachable"
  >("unchecked");

  const { field, handleSubmit, watch, getValues } = useAppForm<CaptchaStepForm>(
    {
      resolver: SETUP_DEBUG ? undefined : zodResolver(CAPTCHA_SETUP_SCHEMA),
      mode: "all",
      defaultValues: {
        enabled: Boolean(config.captcha),
        key: config?.captcha?.siteKey,
        url: config?.captcha?.url,
        ...defaultValues,
      },
    },
  );

  const enabled = watch("enabled");

  const onClickCheck = useCallback(async () => {
    setCheckStatus("unchecked");

    try {
      const { enabled, key, secret, url } = getValues();
      const patchResponse = await fetch({
        pathname: "/0/setup/captcha",
        method: "PATCH",
        body: {
          enabled: enabled ? "true" : "false",
          url,
          siteKey: key,
          secretKey: secret,
        },
      });
      if (patchResponse.status !== HttpStatusCode.OK)
        return setCheckStatus("not_reachable");

      await fetchConfig();
      const checkResponse = await fetch({
        pathname: "/0/setup/captcha",
        method: "GET",
        captcha: true,
      });
      if (checkResponse.status !== HttpStatusCode.OK)
        return setCheckStatus("not_reachable");

      setCheckStatus("reachable");
    } catch (e) {
      console.error(e);
      setCheckStatus("not_reachable");
    }
  }, [fetch, getValues, setCheckStatus]);

  const $onSubmit = useCallback(
    (data: CaptchaStepForm) => {
      onSubmit(data);
    },
    [onSubmit],
  );

  return (
    <form
      className="p-card flex gap-6 flex-col"
      onSubmit={handleSubmit($onSubmit)}
    >
      <div className="flex gap-3 flex-col">
        <label className="title">{t("setup.steps.captcha.title")}</label>
        <label>{t("setup.steps.captcha.description")}</label>
        <CheckboxComponent
          title={t("setup.steps.captcha.enabled.title")}
          {...field("enabled")}
        />
        <InputComponent
          title={t("setup.steps.captcha.url.title")}
          hint={t("setup.steps.captcha.url.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("url")}
        />
        <InputComponent
          title={t("setup.steps.captcha.key.title")}
          hint={t("setup.steps.captcha.key.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("key")}
        />
        <InputComponent
          title={t("setup.steps.captcha.secret.title")}
          hint={t("setup.steps.captcha.secret.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("secret")}
        />

        <div className="flex gap-3 items-center">
          <ButtonComponent
            type="button"
            onClick={onClickCheck}
            disabled={!enabled}
          >
            {t("setup.steps.captcha.check")}
          </ButtonComponent>
          <LabelComponent
            accent={checkStatus === "reachable"}
            error={checkStatus === "not_reachable"}
          >
            {t(`setup.steps.captcha.status.${checkStatus}`)}
          </LabelComponent>
        </div>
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
