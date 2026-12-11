"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CalendarClock, Pencil } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Button,
  Card,
  CardTitle,
  type DialCodeOption,
  FormGrid,
  Input,
  InputGroup,
  joinPhoneNumber,
  PhoneInput,
  RadioGroup,
  splitPhoneNumber,
  TextArea,
  TextField,
  Tooltip,
} from "@/components/ui";
import { ChangeRequestDialog, companyChangeLabelKey } from "@/features/account/components/company-change/change-request-dialog";
import { ChangeRequestStatus } from "@/features/account/components/company-change/change-request-status";
import { useCurrentCompanyChange } from "@/features/account/hooks/useCompanyChangeRequest";
import useUpdateProfile from "@/features/account/hooks/useUpdateProfile";
import { isBusinessAccount } from "@/features/team/permissions";
import type { CompanyChangeKey } from "@/schema/company-change.schema";
import { COMPANY_DESCRIPTION_MAX, createProfileSchema, PAYMENT_DAYS_MAX, stripPhone, type ProfileFormValues } from "@/schema/profile.schema";

type PhoneField = "phoneNumber" | "whatssAppNumber" | "viberNumber";
type DialCodes = Record<PhoneField, DialCodeOption>;

const PHONE_FIELDS = [
  { name: "phoneNumber", label: "account.phoneNumber", placeholder: "account.phonePlaceholder" },
  { name: "whatssAppNumber", label: "account.whatsapp", placeholder: "account.whatsappPlaceholder" },
  { name: "viberNumber", label: "account.viber", placeholder: "account.viberPlaceholder" },
] as const;

const toFormState = (profile: User) => {
  const phone = splitPhoneNumber(profile.phoneNumber);
  const whatsapp = splitPhoneNumber(profile.whatssAppNumber);
  const viber = splitPhoneNumber(profile.viberNumber);
  const values: ProfileFormValues = {
    companyDescription: profile.companyDescription ?? "",
    city: profile.city ?? "",
    streetAddress: profile.streetAddress ?? "",
    postalCode: profile.postalCode ?? "",
    phoneNumber: phone.number,
    whatssAppNumber: whatsapp.number,
    viberNumber: viber.number,
    paymentType: profile.paymentType ?? "",
    paymentTimeType: profile.paymentTimeType != null ? String(profile.paymentTimeType) : "",
  };
  const dialCodes: DialCodes = { phoneNumber: phone.dialCode, whatssAppNumber: whatsapp.dialCode, viberNumber: viber.dialCode };
  return { values, dialCodes };
};

const toPayload = (values: ProfileFormValues, dialCodes: DialCodes): UpdateProfilePayload => ({
  companyDescription: values.companyDescription.trim(),
  city: values.city.trim(),
  streetAddress: values.streetAddress.trim(),
  postalCode: values.postalCode.trim(),
  phoneNumber: joinPhoneNumber(dialCodes.phoneNumber, stripPhone(values.phoneNumber)),
  whatssAppNumber: joinPhoneNumber(dialCodes.whatssAppNumber, stripPhone(values.whatssAppNumber)),
  viberNumber: joinPhoneNumber(dialCodes.viberNumber, stripPhone(values.viberNumber)),
  paymentType: values.paymentType || undefined,
  // The term only goes with deferred payment
  paymentTimeType: values.paymentType === "debt" && values.paymentTimeType ? Number(values.paymentTimeType) : undefined,
});

// Fields the API lets you empty; the others reject an empty string
const CLEARABLE: (keyof UpdateProfilePayload)[] = ["postalCode"];

// Keeps only fields that changed and aren't empty or unset (except the clearable ones)
const getChanges = (current: UpdateProfilePayload, saved: UpdateProfilePayload): UpdateProfilePayload =>
  Object.fromEntries(
    Object.entries(current).filter(
      ([key, value]) => value !== undefined && (value !== "" || CLEARABLE.includes(key as keyof UpdateProfilePayload)) && value !== saved[key as keyof UpdateProfilePayload],
    ),
  );

const PAYMENT_OPTIONS = [
  { value: "cash", icon: Banknote, label: "company.paymentCash", description: "company.paysAtOnce" },
  { value: "debt", icon: CalendarClock, label: "company.paymentDebt", description: "account.paymentDebtDesc" },
] as const;

// The company profile form (mobile: ProfileForm in app/(profile)/account-info.tsx).
// Name, registration number and country change only through a reviewed request.
export function ProfileForm({ profile }: { profile: User }) {
  const { t } = useTranslation();
  // Edits are blocked by the API until an admin approves the company
  const isPendingApproval = profile.userIsActive === false;
  // Members (admins and dispatchers) see the company profile but can't change it: PUT /profile is the business account's
  const isLocked = isPendingApproval || !isBusinessAccount(profile.account?.role);

  // Payment terms are what carriers check before taking a load: asked of companies that post loads
  const postsLoads = profile.companyType !== "carrier";

  const [initial] = useState(() => toFormState(profile));
  // What the server has: a field left as saved always passes, a saved city, street or phone can't be emptied
  const [savedValues, setSavedValues] = useState(initial.values);
  const schema = useMemo(() => createProfileSchema(savedValues), [savedValues]);
  const [dialCodes, setDialCodes] = useState<DialCodes>(initial.dialCodes);
  // What the server has — Save is enabled only when the form differs from it
  const [baseline, setBaseline] = useState(() => toPayload(initial.values, initial.dialCodes));
  const { control, handleSubmit, reset } = useForm<ProfileFormValues>({ resolver: zodResolver(schema), defaultValues: initial.values });

  // When fresh profile data arrives, it becomes the form's new baseline
  // (state adjusted while rendering, the form's own store in an effect)
  const [syncedProfile, setSyncedProfile] = useState(profile);
  if (profile !== syncedProfile) {
    const next = toFormState(profile);
    setSyncedProfile(profile);
    setDialCodes(next.dialCodes);
    setBaseline(toPayload(next.values, next.dialCodes));
    setSavedValues(next.values);
  }
  useEffect(() => reset(toFormState(profile).values), [profile, reset]);

  const values = useWatch({ control }) as ProfileFormValues;
  const hasChanges = Object.keys(getChanges(toPayload(values, dialCodes), baseline)).length > 0;
  const { mutate: updateProfile, isPending: isSaving } = useUpdateProfile();

  const onSave = handleSubmit((formValues) => {
    const submittedDialCodes = dialCodes;
    updateProfile(getChanges(toPayload(formValues, submittedDialCodes), baseline), {
      // What was just saved becomes the baseline, so Save disables right away
      onSuccess: () => {
        reset(formValues);
        setBaseline(toPayload(formValues, submittedDialCodes));
        setSavedValues(formValues);
      },
    });
  });

  // One open request at a time, and only for an approved company
  const [changeField, setChangeField] = useState<CompanyChangeKey | null>(null);
  const { data: changeRequest, isSuccess: isChangeRequestLoaded } = useCurrentCompanyChange(!isLocked);
  const canRequestChange = !isLocked && isChangeRequestLoaded && !changeRequest;

  // Read-only value with a pencil that opens the change request dialog
  const lockedField = (field: CompanyChangeKey, value: string) => {
    const label = t(companyChangeLabelKey[field]);
    return (
      <TextField label={label}>
        {(p) => (
          <InputGroup
            {...p}
            readOnly
            value={value}
            end={
              canRequestChange && (
                <Tooltip content={t("account.requestChange")}>
                  <Button type="button" variant="ghost" size="xs" isIconOnly aria-label={`${t("account.requestChange")}: ${label}`} onClick={() => setChangeField(field)}>
                    <Pencil size={16} aria-hidden />
                  </Button>
                </Tooltip>
              )
            }
          />
        )}
      </TextField>
    );
  };

  return (
    <form onSubmit={onSave} noValidate className="flex flex-col gap-6">
      {isPendingApproval ? (
        <Alert status="warning" title={t("account.pendingApproval")} description={t("account.pendingApprovalDesc")} />
      ) : (
        isLocked && <Alert title={t("account.readOnlyTitle")} description={t("account.readOnlyDesc")} />
      )}
      {!isLocked && changeRequest && <ChangeRequestStatus request={changeRequest} />}

      <Card className="flex flex-col gap-5">
        <CardTitle as="h2">{t("company.title")}</CardTitle>
        <FormGrid>
          {lockedField("companyName", profile.companyName)}
          <TextField label={t("auth.email")}>{(p) => <Input {...p} readOnly value={profile.businessEmail ?? ""} />}</TextField>
          {lockedField("companyRegistrationNumber", profile.companyRegistrationNumber ?? "")}
          {lockedField("country", profile.country ?? "")}
          <TextField label={t("account.companyType")}>{(p) => <Input {...p} readOnly value={t(profile.companyType === "carrier" ? "auth.Carrier" : "auth.Customer")} />}</TextField>
          <Controller
            control={control}
            name="city"
            render={({ field, fieldState }) => (
              <TextField label={t("auth.city")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                {(p) => <Input {...p} {...field} disabled={isLocked} maxLength={100} autoComplete="address-level2" placeholder={t("auth.enterCity")} />}
              </TextField>
            )}
          />
          <Controller
            control={control}
            name="streetAddress"
            render={({ field, fieldState }) => (
              <TextField label={t("auth.street")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                {(p) => <Input {...p} {...field} disabled={isLocked} maxLength={255} autoComplete="street-address" placeholder={t("auth.enterStreet")} />}
              </TextField>
            )}
          />
          <Controller
            control={control}
            name="postalCode"
            render={({ field, fieldState }) => (
              <TextField label={t("auth.postalCode")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                {(p) => <Input {...p} {...field} disabled={isLocked} maxLength={12} autoComplete="postal-code" placeholder={t("auth.enterPostalCode")} />}
              </TextField>
            )}
          />
          <Controller
            control={control}
            name="companyDescription"
            render={({ field, fieldState }) => (
              <TextField label={t("account.about")} className="col-span-full" error={fieldState.error && t(fieldState.error.message ?? "")}>
                {(p) => <TextArea {...p} {...field} disabled={isLocked} rows={4} maxLength={COMPANY_DESCRIPTION_MAX} placeholder={t("account.aboutPlaceholder")} />}
              </TextField>
            )}
          />
        </FormGrid>
      </Card>

      <Card className="flex flex-col gap-5">
        <CardTitle as="h2">{t("company.contacts")}</CardTitle>
        <FormGrid columns={3}>
          {PHONE_FIELDS.map(({ name, label, placeholder }) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field, fieldState }) => (
                <TextField label={t(label)} error={fieldState.error && t(fieldState.error.message ?? "")}>
                  {(p) => (
                    <PhoneInput
                      {...p}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isLocked}
                      placeholder={t(placeholder)}
                      dialCode={dialCodes[name]}
                      dialCodeLabel={t("web.countryCode")}
                      onDialCodeChange={(code) => setDialCodes((prev) => ({ ...prev, [name]: code }))}
                    />
                  )}
                </TextField>
              )}
            />
          ))}
        </FormGrid>
      </Card>

      {postsLoads && (
        <Card className="flex flex-col gap-5">
          <CardTitle as="h2">{t("company.payment")}</CardTitle>
          <Controller
            control={control}
            name="paymentType"
            render={({ field }) => (
              <RadioGroup<PaymentType>
                aria-label={t("company.payment")}
                name="payment-type"
                value={field.value || null}
                onChange={field.onChange}
                options={PAYMENT_OPTIONS.map(({ value, icon: Icon, label, description }) => ({
                  value,
                  label: t(label),
                  description: t(description),
                  icon: <Icon size={20} aria-hidden />,
                  disabled: isLocked,
                }))}
              />
            )}
          />
          {values.paymentType === "debt" && (
            <FormGrid>
              <Controller
                control={control}
                name="paymentTimeType"
                render={({ field, fieldState }) => (
                  <TextField label={t("company.daysToPay")} isRequired description={t("account.paymentDaysHint")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                    {(p) => (
                      <Input
                        {...p}
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ""))}
                        disabled={isLocked}
                        inputMode="numeric"
                        maxLength={String(PAYMENT_DAYS_MAX).length}
                        placeholder="14"
                      />
                    )}
                  </TextField>
                )}
              />
            </FormGrid>
          )}
        </Card>
      )}

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving} disabled={isLocked || !hasChanges}>
          {t("common.save")}
        </Button>
      </div>

      {!isLocked && <ChangeRequestDialog field={changeField} profile={profile} onClose={() => setChangeField(null)} />}
    </form>
  );
}
