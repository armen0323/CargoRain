"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Checkbox, FieldError } from "@/components/ui";
import type { SignupInput } from "@/schema/auth.schema";
import { authLinkClass } from "../auth-page";
import { PasswordField } from "../password-field";
import { PasswordRules } from "../password-rules";
import Link from "@/i18next/navigation";

// Step 3: password, its rules, terms consent (mobile: signup/account-step.tsx)
export function AccountStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<SignupInput>();
  const password = useWatch({ control, name: "password" }) ?? "";

  return (
    <div className="flex flex-col gap-5">
      <PasswordField control={control} name="password" label={t("auth.password")} placeholder={t("auth.enterYourPassword")} autoComplete="new-password" autoFocus />
      <PasswordRules password={password} />
      <PasswordField control={control} name="confirmPassword" label={t("auth.confirmPassword")} placeholder={t("auth.enterYourPassword")} autoComplete="new-password" />
      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-1.5">
            <Checkbox
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
              onBlur={field.onBlur}
              aria-invalid={!!fieldState.error || undefined}
              className="items-start text-sm text-muted"
              label={
                <span>
                  {t("auth.agreeTo")}{" "}
                  <Link href="/legal/terms" target="_blank" className={authLinkClass}>
                    {t("account.termsOfUse")}
                  </Link>{" "}
                  {t("auth.and")}{" "}
                  <Link href="/legal/privacy" target="_blank" className={authLinkClass}>
                    {t("account.privacyPolicy")}
                  </Link>
                </span>
              }
            />
            {fieldState.error && <FieldError>{t(fieldState.error.message ?? "")}</FieldError>}
          </div>
        )}
      />
    </div>
  );
}
