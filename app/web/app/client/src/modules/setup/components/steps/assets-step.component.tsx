import React, { useCallback, useState } from "react";
import {
  SetupStepProps,
  type S3AssetsStepForm,
} from "shared/types/setup.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { S3_ASSETS_SETUP_SCHEMA } from "shared/consts/setup.consts.ts";
import { useTranslation } from "react-i18next";
import { InputComponent } from "shared/components/forms/input.component.tsx";
import { SETUP_DEBUG } from "shared/consts/development.consts.ts";
import { CheckboxComponent } from "shared/components/forms/checkbox-component.tsx";
import { LabelComponent } from "shared/components/label.component.tsx";
import { useApi } from "shared/hooks/use-api.tsx";
import { HttpStatusCode } from "@shared/enums/http-status-code.enums.ts";

export const AssetsStepComponent: React.FC<
  SetupStepProps<S3AssetsStepForm>
> = ({ onSubmit, defaultValues, onBack }) => {
  const { t } = useTranslation();
  const { fetch } = useApi();

  const [checkStatus, setCheckStatus] = useState<
    "unchecked" | "reachable" | "not_reachable"
  >("unchecked");

  const { field, handleSubmit, watch, getValues } =
    useAppForm<S3AssetsStepForm>({
      resolver: SETUP_DEBUG ? undefined : zodResolver(S3_ASSETS_SETUP_SCHEMA),
      mode: "all",
      defaultValues: {
        enabled: false,
        ...defaultValues,
      },
    });

  const enabled = watch("enabled");

  const onClickCheck = useCallback(async () => {
    setCheckStatus("unchecked");

    try {
      const { enabled, bucket, accessKey, secretKey, endPoint, region } =
        getValues();
      const patchResponse = await fetch({
        pathname: "/0/setup/s3/assets",
        method: "PATCH",
        body: {
          enabled,
          bucket,
          accessKey,
          secretKey,
          endPoint,
          region,
        },
      });
      if (patchResponse.status !== HttpStatusCode.OK)
        return setCheckStatus("not_reachable");

      //   await fetchConfig();
      const checkResponse = await fetch({
        pathname: "/0/setup/s3/assets",
        method: "GET",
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
    (data: S3AssetsStepForm) => {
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
        <label className="title">{t("setup.steps.assets.title")}</label>
        <label>{t("setup.steps.assets.description")}</label>
        <CheckboxComponent
          title={t("setup.steps.assets.enabled.title")}
          {...field("enabled")}
        />
        <div className="flex gap-3">
          <InputComponent
            title={t("setup.steps.assets.endPoint.title")}
            hint={t("setup.steps.assets.endPoint.hint")}
            className="max-w-100 w-1/2"
            disabled={!enabled}
            {...field("endPoint")}
          />
          <InputComponent
            title={t("setup.steps.assets.region.title")}
            hint={t("setup.steps.assets.region.hint")}
            className="max-w-100 w-1/2"
            disabled={!enabled}
            {...field("region")}
          />
        </div>
        <InputComponent
          title={t("setup.steps.assets.bucket.title")}
          hint={t("setup.steps.assets.bucket.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("bucket")}
        />
        <InputComponent
          title={t("setup.steps.assets.accessKey.title")}
          hint={t("setup.steps.assets.accessKey.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("accessKey")}
        />
        <InputComponent
          title={t("setup.steps.assets.secretKey.title")}
          hint={t("setup.steps.assets.secretKey.hint")}
          className="max-w-100"
          disabled={!enabled}
          {...field("secretKey")}
        />
        <div className="flex gap-3 items-center">
          <ButtonComponent
            type="button"
            onClick={onClickCheck}
            disabled={!enabled}
          >
            {t("setup.steps.assets.check")}
          </ButtonComponent>
          <LabelComponent
            accent={checkStatus === "reachable"}
            error={checkStatus === "not_reachable"}
          >
            {t(`setup.steps.assets.status.${checkStatus}`)}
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
