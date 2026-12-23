"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CalendarClock, FileText, Globe, Mail, MapPin, Pencil, Phone, ShieldCheck, Store, Wallet, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Button,
  Card,
  CardIconHeader,
  type DialCodeOption,
  FormGrid,
  Input,
  IconBadge,
  type IconTone,
  joinPhoneNumber,
  PhoneInput,
  RadioGroup,
  splitPhoneNumber,
  TextArea,
  TextField,
} from "@/components/ui";
import { SaveBar } from "@/components/layout/app-shell";
import { ChangeRequestDialog } from "@/features/account/components/company-change/change-request-dialog";
import { ChangeRequestStatus } from "@/features/account/components/company-change/change-request-status";
import { useCurrentCompanyChange } from "@/features/account/hooks/useCompanyChangeRequest";
import useUpdateProfile from "@/features/account/hooks/useUpdateProfile";
import { cn } from "@/helpers/utils/cn";
import { isBusinessAccount } from "@/features/team/permissions";
import type { CompanyChangeKey } from "@/schema/company-change.schema";
import { COMPANY_DESCRIPTION_MAX, createProfileSchema, PAYMENT_DAYS_MAX, stripPhone, type ProfileFormValues } from "@/schema/profile.schema";
import { FEATURES } from "@/consts/features";

const cardClass = "flex min-w-0 flex-col gap-5 border border-border/60 max-sm:p-4";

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
// What the company edits itself on the left, its registered details on the right: those change only
// through a reviewed request. Save stays in sight at the bottom while something is changed.
export function ProfileForm({ profile }: { profile: User }) {
  const { t } = useTranslation();
  // Edits are blocked by the API until an admin approves the company
  const isPendingApproval = profile.userIsActive === false;
  // Members (admins and dispatchers) see the company profile but can't change it: PUT /profile is the business account's
  const isLocked = isPendingApproval || !isBusinessAccount(profile.account?.role);

  // Payment terms are what carriers check before taking a load: asked of companies that post loads
  const postsLoads = FEATURES.companyPaymentTerms && profile.companyType !== "carrier";

  const [initial] = useState(() => toFormState(profile));
  // What the server has: a field left as saved always passes, a saved city, street or phone can't be emptied
  const [savedValues, setSavedValues] = useState(initial.values);
  const schema = useMemo(() => createProfileSchema(savedValues), [savedValues]);
  const [dialCodes, setDialCodes] = useState<DialCodes>(initial.dialCodes);
  const [savedDialCodes, setSavedDialCodes] = useState<DialCodes>(initial.dialCodes);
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
    setSavedDialCodes(next.dialCodes);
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
        setSavedDialCodes(submittedDialCodes);
      },
    });
  });

  const discard = () => {
    reset(savedValues);
    setDialCodes(savedDialCodes);
  };

  // One open request at a time, and only for an approved company
  const [changeField, setChangeField] = useState<CompanyChangeKey | null>(null);
  const { data: changeRequest, isSuccess: isChangeRequestLoaded } = useCurrentCompanyChange(!isLocked);
  const canRequestChange = !isLocked && isChangeRequestLoaded && !changeRequest;

  // The registered details: they change only through a request our team checks
  const officialRow = (icon: LucideIcon, tone: IconTone, label: string, value: string, field?: CompanyChangeKey) => (
    <div className="flex flex-1 items-center gap-3 py-3.5">
      <IconBadge icon={icon} tone={tone} />
      <div className="flex min-w-0 flex-1 flex-col">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className={cn("text-base font-semibold wrap-anywhere", value ? "text-foreground" : "text-muted")}>{value || t("account.notSet")}</dd>
      </div>
      {field && canRequestChange && (
        <Button variant="outline" size="xs" aria-label={`${t("account.requestChange")}: ${label}`} onClick={() => setChangeField(field)}>
          <Pencil size={14} aria-hidden /> {t("account.info.change")}
        </Button>
      )}
    </div>
  );

  return (
    <form onSubmit={onSave} noValidate className="flex flex-col gap-4">
      {!isPendingApproval && isLocked && <Alert title={t("account.readOnlyTitle")} description={t("account.readOnlyDesc")} />}
      {!isLocked && changeRequest && <ChangeRequestStatus request={changeRequest} />}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card padding="lg" className={cardClass}>
          <CardIconHeader icon={MapPin} tone="blue" title={t("account.info.aboutTitle")} hint={t("account.info.aboutHint")} />
          <FormGrid columns="short">
            <Controller
              control={control}
              name="city"
              render={({ field, fieldState }) => (
                <TextField label={t("auth.city")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                  {(p) => <Input variant="soft" {...p} {...field} disabled={isLocked} maxLength={100} autoComplete="address-level2" placeholder={t("auth.enterCity")} />}
                </TextField>
              )}
            />
            <Controller
              control={control}
              name="postalCode"
              render={({ field, fieldState }) => (
                <TextField label={t("auth.postalCode")} error={fieldState.error && t(fieldState.error.message ?? "")}>
                  {(p) => <Input variant="soft" {...p} {...field} disabled={isLocked} maxLength={12} autoComplete="postal-code" placeholder={t("auth.enterPostalCode")} />}
                </TextField>
              )}
            />
            <Controller
              control={control}
              name="streetAddress"
              render={({ field, fieldState }) => (
                <TextField label={t("auth.street")} className="col-span-full" error={fieldState.error && t(fieldState.error.message ?? "")}>
                  {(p) => <Input variant="soft" {...p} {...field} disabled={isLocked} maxLength={255} autoComplete="street-address" placeholder={t("auth.enterStreet")} />}
                </TextField>
              )}
            />
          </FormGrid>
          <Controller
            control={control}
            name="companyDescription"
            render={({ field, fieldState }) => (
              <TextField label={t("account.about")} className="flex-1" error={fieldState.error && t(fieldState.error.message ?? "")}>
                {(p) => (
                  <TextArea
                    variant="soft"
                    {...p}
                    {...field}
                    disabled={isLocked}
                    rows={4}
                    className="flex-1"
                    maxLength={COMPANY_DESCRIPTION_MAX}
                    placeholder={t("account.aboutPlaceholder")}
                  />
                )}
              </TextField>
            )}
          />
        </Card>

        <Card padding="lg" className={cardClass}>
          <CardIconHeader icon={ShieldCheck} tone="green" title={t("account.info.officialTitle")} hint={t("account.info.officialHint")} />
          <dl className="flex flex-1 flex-col divide-y divide-border">
            {officialRow(Store, "violet", t("auth.companyName"), profile.companyName, "companyName")}
            {officialRow(FileText, "amber", t("auth.registrationNumber"), profile.companyRegistrationNumber ?? "", "companyRegistrationNumber")}
            {officialRow(Globe, "teal", t("auth.country"), profile.country ?? "", "country")}
            {officialRow(Mail, "pink", t("auth.email"), profile.businessEmail ?? "")}
          </dl>
        </Card>
      </div>

      <Card padding="lg" className={cardClass}>
        <CardIconHeader icon={Phone} tone="teal" title={t("company.contacts")} hint={t("account.info.contactsHint")} />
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
                      variant="soft"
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
        <Card padding="lg" className={cardClass}>
          <CardIconHeader icon={Wallet} tone="amber" title={t("company.payment")} hint={t("account.info.paymentHint")} />
          <Controller
            control={control}
            name="paymentType"
            render={({ field }) => (
              <RadioGroup<PaymentType>
                aria-label={t("company.payment")}
                isOutlined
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
                        variant="soft"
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

      {!isLocked && hasChanges && (
        <SaveBar message={t("account.info.unsaved")}>
          <Button variant="ghost" size="sm" disabled={isSaving} onClick={discard}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" size="sm" isLoading={isSaving}>
            {t("common.save")}
          </Button>
        </SaveBar>
      )}

      {!isLocked && <ChangeRequestDialog field={changeField} profile={profile} onClose={() => setChangeField(null)} />}
    </form>
  );
}
