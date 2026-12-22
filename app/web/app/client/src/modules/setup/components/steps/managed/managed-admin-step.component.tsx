import React, { useCallback, useMemo, useState } from "react";
import {
  SetupStepProps,
  ManagedAdminStepForm,
} from "shared/types/setup.types.ts";
import { ButtonComponent } from "shared/components/forms/button.component.tsx";
import { useAppForm } from "shared/hooks/use-app-form.tsx";
import { zodResolver } from "@hookform/resolvers/zod";
import { MANAGED_ADMIN_SETUP_SCHEMA } from "shared/consts/setup.consts.ts";
import { useTranslation } from "react-i18next";
import { SETUP_DEBUG } from "shared/consts/development.consts.ts";

export const ManagedAdminStepComponent: React.FC<
  SetupStepProps<ManagedAdminStepForm>
> = ({ onSubmit, defaultValues, onChange, onBack }) => {
  const { t } = useTranslation();

  const [email] = useState<null | string>(null);

  const { handleSubmit, getValues } = useAppForm<ManagedAdminStepForm>({
    resolver: SETUP_DEBUG ? undefined : zodResolver(MANAGED_ADMIN_SETUP_SCHEMA),
    mode: "all",
    defaultValues,
    onChange,
  });

  const { accountId } = useMemo(() => getValues(), [getValues]);

  const onClickLogin = useCallback(() => {
    console.log("onClickLogin");
  }, []);

  const onClickLogout = useCallback(() => {
    console.log("onClickLogout");
  }, []);

  return (
    <form
      className="p-card flex gap-6 flex-col"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex gap-3 flex-col">
        <label className="title">{t("setup.steps.managed_admin.title")}</label>
        <label>{t("setup.steps.managed_admin.description")}</label>
        <div className="flex flex-col divide-y divide-dotted divide-(--line) max-w-100">
          <div className="flex justify-between">
            <label>{t("setup.steps.managed_admin.account_id")}</label>
            <label className="font-bold">{accountId ?? "-"}</label>
          </div>
          <div className="flex justify-between">
            <label>{t("setup.steps.managed_admin.account_email")}</label>
            <label className="font-bold">{email ?? "-"}</label>
          </div>
          <div className="flex justify-between">
            <label>{t("setup.steps.managed_admin.role")}</label>
            <label className="font-bold">
              {t("setup.steps.managed_admin.hotel_admin")}
            </label>
          </div>
        </div>
        <div className="flex gap-3">
          <ButtonComponent
            type="button"
            accent
            className="max-w-100"
            onClick={onClickLogin}
          >
            {t("setup.steps.managed_admin.log_in")}
          </ButtonComponent>
          <ButtonComponent
            type="button"
            className="max-w-100"
            disabled={!accountId}
            onClick={onClickLogout}
          >
            {t("setup.steps.managed_admin.logout")}
          </ButtonComponent>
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
