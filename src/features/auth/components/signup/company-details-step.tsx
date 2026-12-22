"use client";

import { Mail } from "lucide-react";
import type { ReactNode } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormInput } from "@/components/form/form-fields";
import { FormGrid, Select, TextField } from "@/components/ui";
import { COUNTRY_CODES, countryFlags, ENABLED_COUNTRY_CODES } from "@/consts";
import type { SignupInput } from "@/schema/auth.schema";

function SectionTitle({ children }: { children: ReactNode }) {
  // A quiet divider heading between groups of fields
  return <h2 className="flex items-center gap-3 px-1.5 pt-2 text-sm font-semibold text-foreground after:h-px after:flex-1 after:bg-separator">{children}</h2>;
}

// Step 2: legal name, country, registration number, legal address, business email
// (mobile: signup/company-details-step.tsx)
export function CompanyDetailsStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<SignupInput>();
  const country = useWatch({ control, name: "country" });
  // The register's name for this ID differs per country (OGRN, BIN, EDRPOU, ...)
  const registrationLabel = country ? t(`auth.registrationNumberLabels.${country}`) : t("auth.registrationNumber");

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle>{t("auth.companySection")}</SectionTitle>
      <FormInput
        control={control}
        name="companyName"
        label={t("auth.companyLegalName")}
        description={t("auth.companyLegalNameHint")}
        placeholder={t("auth.enterYourCompanyName")}
        autoComplete="organization"
        isRequired
        autoFocus
      />
      <FormGrid>
        <Controller
          control={control}
          name="country"
          render={({ field, fieldState }) => (
            <TextField label={t("auth.country")} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) => (
                <Select
                  {...p}
                  value={field.value ?? null}
                  onChange={field.onChange}
                  placeholder={t("auth.chooseYourCountry")}
                  options={COUNTRY_CODES.map((code) => ({
                    value: code,
                    label: t(`common.countries.${code}`),
                    icon: <span aria-hidden>{countryFlags[code]}</span>,
                    // The others open later
                    disabled: !ENABLED_COUNTRY_CODES.includes(code),
                  }))}
                />
              )}
            </TextField>
          )}
        />
        <FormInput
          control={control}
          name="companyRegistrationNumber"
          label={registrationLabel}
          placeholder={t("auth.enterRegistrationNumber")}
          autoCapitalize="characters"
          maxLength={30}
          isRequired
        />
      </FormGrid>

      <SectionTitle>{t("auth.legalAddress")}</SectionTitle>
      <FormGrid>
        <FormInput control={control} name="city" label={t("auth.city")} placeholder={t("auth.enterCity")} autoComplete="address-level2" isRequired />
        <FormInput control={control} name="postalCode" label={t("auth.postalCode")} placeholder={t("auth.enterPostalCode")} autoComplete="postal-code" maxLength={12} />
      </FormGrid>
      <FormInput control={control} name="street" label={t("auth.street")} placeholder={t("auth.enterStreet")} autoComplete="street-address" isRequired />
      <FormInput
        control={control}
        name="email"
        type="email"
        start={<Mail size={18} aria-hidden />}
        label={t("auth.businessEmail")}
        description={t("auth.businessEmailHint")}
        placeholder={t("auth.enterYourEmail")}
        autoComplete="email"
        isRequired
      />
    </div>
  );
}
