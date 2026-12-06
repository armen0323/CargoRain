"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Alert, Button, Dialog, Input, Select, TextArea, TextField } from "@/components/ui";
import { COUNTRY_CODES, countryApiNames, countryFlags, type CountryCode } from "@/consts";
import { useCreateCompanyChange } from "@/features/account/hooks/useCompanyChangeRequest";
import { getCompanyChangeSchema, type CompanyChangeFormValues, type CompanyChangeKey } from "@/schema/company-change.schema";

// The profile stores the English name ("Armenia"); the picker works with codes
export const countryCodeFromName = (name?: string) => COUNTRY_CODES.find((code) => countryApiNames[code].toLowerCase() === name?.trim().toLowerCase());

// What the profile has now for the field, in the form's shape
const currentValue = (field: CompanyChangeKey, profile: User) => (field === "country" ? (countryCodeFromName(profile.country) ?? "") : (profile[field] ?? "").trim());

export const companyChangeLabelKey = {
  companyName: "auth.companyName",
  companyRegistrationNumber: "auth.registrationNumber",
  country: "auth.country",
} as const satisfies Record<CompanyChangeKey, string>;

interface ChangeRequestDialogProps {
  // The detail whose pencil was clicked; null = closed
  field: CompanyChangeKey | null;
  profile: User;
  onClose: () => void;
}

// Asks for a reviewed change of the company name, registration number or
// country (mobile: features/account/components/company-change/request-sheet).
export function ChangeRequestDialog({ field, profile, onClose }: ChangeRequestDialogProps) {
  const { t } = useTranslation();
  const { mutate: createRequest, isPending } = useCreateCompanyChange();
  const activeField = field ?? "companyName";
  const { control, handleSubmit, reset } = useForm<CompanyChangeFormValues>({
    resolver: zodResolver(getCompanyChangeSchema(activeField)),
    defaultValues: { value: currentValue(activeField, profile), comment: "" },
  });

  // Each opening starts fresh from the field's current value
  useEffect(() => {
    if (field) reset({ value: currentValue(field, profile), comment: "" });
  }, [field, profile, reset]);

  const value = useWatch({ control, name: "value" });
  const hasChanges = value.trim() !== currentValue(activeField, profile);

  const onSubmit = handleSubmit(({ value: next, comment }) => {
    const payload: CreateCompanyChangePayload = activeField === "country" ? { country: countryApiNames[next as CountryCode] } : { [activeField]: next };
    if (comment) payload.comment = comment;
    createRequest(payload, { onSuccess: onClose });
  });

  const formId = "company-change-form";
  return (
    <Dialog
      isOpen={!!field}
      onOpenChange={(open) => !open && !isPending && onClose()}
      isDismissable={!isPending}
      title={t(`account.requestChangeTitles.${activeField}`)}
      footer={
        <>
          <Button variant="ghost" size="sm" disabled={isPending} onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form={formId} size="sm" isLoading={isPending} disabled={!hasChanges}>
            {t("account.sendChangeRequest")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Alert status="warning" title={t("account.requestChange")} description={t("account.requestChangeDesc")} />
        <Controller
          control={control}
          name="value"
          render={({ field: input, fieldState }) => (
            <TextField label={t(companyChangeLabelKey[activeField])} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) =>
                activeField === "country" ? (
                  <Select<string>
                    {...p}
                    value={input.value}
                    onChange={input.onChange}
                    placeholder={t("auth.chooseYourCountry")}
                    options={COUNTRY_CODES.map((code) => ({ value: code, label: t(`common.countries.${code}`), icon: <span aria-hidden>{countryFlags[code]}</span> }))}
                  />
                ) : (
                  <Input {...p} {...input} autoComplete="off" maxLength={activeField === "companyRegistrationNumber" ? 30 : undefined} />
                )
              }
            </TextField>
          )}
        />
        <Controller
          control={control}
          name="comment"
          render={({ field: input, fieldState }) => (
            <TextField label={t("account.changeReason")} error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) => <TextArea {...p} {...input} rows={3} maxLength={2000} placeholder={t(`account.changeReasonPlaceholders.${activeField}`)} />}
            </TextField>
          )}
        />
      </form>
    </Dialog>
  );
}
