"use client";

import { ArrowLeftRight, Package, Truck } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FieldError, RadioGroup } from "@/components/ui";
import { SIGNUP_COMPANY_TYPES, type SignupCompanyType } from "@/consts";
import type { SignupInput } from "@/schema/auth.schema";

const ICONS: Record<SignupCompanyType, typeof Truck> = { carrier: Truck, customer: Package, combo: ArrowLeftRight };

// Step 1: carrier / customer / combo (mobile: signup/company-type-step.tsx)
export function CompanyTypeStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<SignupInput>();
  return (
    <Controller
      control={control}
      name="companyType"
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-2">
          <RadioGroup
            aria-label={t("auth.chooseYourRole")}
            value={field.value ?? null}
            onChange={field.onChange}
            className="sm:grid-cols-1"
            options={SIGNUP_COMPANY_TYPES.map((type) => {
              const Icon = ICONS[type];
              return { value: type, label: t(`auth.companyTypes.${type}.title`), description: t(`auth.companyTypes.${type}.description`), icon: <Icon size={20} /> };
            })}
          />
          {fieldState.error && <FieldError>{t(fieldState.error.message ?? "")}</FieldError>}
        </div>
      )}
    />
  );
}
