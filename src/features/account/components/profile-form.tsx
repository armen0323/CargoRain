"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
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
  splitPhoneNumber,
  TextArea,
  TextField,
  Tooltip,
} from "@/components/ui";
import { ChangeRequestDialog, companyChangeLabelKey } from "@/features/account/components/company-change/change-request-dialog";
import { ChangeRequestStatus } from "@/features/account/components/company-change/change-request-status";
import { useCurrentCompanyChange } from "@/features/account/hooks/useCompanyChangeRequest";
import useUpdateProfile from "@/features/account/hooks/useUpdateProfile";
import { isDispatcher } from "@/features/team/permissions";
import type { CompanyChangeKey } from "@/schema/company-change.schema";
import { profileSchema, type ProfileFormValues } from "@/schema/profile.schema";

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
    companyAddress: profile.companyAddress ?? "",
    phoneNumber: phone.number,
    whatssAppNumber: whatsapp.number,
    viberNumber: viber.number,
  };
  const dialCodes: DialCodes = { phoneNumber: phone.dialCode, whatssAppNumber: whatsapp.dialCode, viberNumber: viber.dialCode };
  return { values, dialCodes };
};

const toPayload = (values: ProfileFormValues, dialCodes: DialCodes): UpdateProfilePayload => ({
  companyDescription: values.companyDescription.trim(),
  companyAddress: values.companyAddress.trim(),
  phoneNumber: joinPhoneNumber(dialCodes.phoneNumber, values.phoneNumber),
  whatssAppNumber: joinPhoneNumber(dialCodes.whatssAppNumber, values.whatssAppNumber),
  viberNumber: joinPhoneNumber(dialCodes.viberNumber, values.viberNumber),
});

// Keeps only fields that changed and aren't empty — the API rejects empty strings
const getChanges = (current: UpdateProfilePayload, saved: UpdateProfilePayload): UpdateProfilePayload =>
  Object.fromEntries(Object.entries(current).filter(([key, value]) => value !== "" && value !== saved[key as keyof UpdateProfilePayload]));

// The company profile form (mobile: ProfileForm in app/(profile)/account-info.tsx).
// Name, registration number and country change only through a reviewed request.
export function ProfileForm({ profile }: { profile: User }) {
  const { t } = useTranslation();
  // Edits are blocked by the API until an admin approves the company
  const isPendingApproval = profile.userIsActive === false;
  // Dispatchers see the company profile but can't change it
  const isLocked = isPendingApproval || isDispatcher(profile.account?.role);

  const [initial] = useState(() => toFormState(profile));
  const [dialCodes, setDialCodes] = useState<DialCodes>(initial.dialCodes);
  // What the server has — Save is enabled only when the form differs from it
  const [baseline, setBaseline] = useState(() => toPayload(initial.values, initial.dialCodes));
  const { control, handleSubmit, reset } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: initial.values });

  // When fresh profile data arrives, it becomes the form's new baseline
  // (state adjusted while rendering, the form's own store in an effect)
  const [syncedProfile, setSyncedProfile] = useState(profile);
  if (profile !== syncedProfile) {
    const next = toFormState(profile);
    setSyncedProfile(profile);
    setDialCodes(next.dialCodes);
    setBaseline(toPayload(next.values, next.dialCodes));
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
            name="companyAddress"
            render={({ field }) => (
              <TextField label={t("account.companyAddress")}>
                {(p) => <Input {...p} {...field} disabled={isLocked} autoComplete="street-address" placeholder={t("account.companyAddressPlaceholder")} />}
              </TextField>
            )}
          />
          <Controller
            control={control}
            name="companyDescription"
            render={({ field }) => (
              <TextField label={t("account.about")} className="col-span-full">
                {(p) => <TextArea {...p} {...field} disabled={isLocked} rows={4} maxLength={500} placeholder={t("account.aboutPlaceholder")} />}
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
              render={({ field }) => (
                <TextField label={t(label)}>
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

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving} disabled={isLocked || !hasChanges}>
          {t("common.save")}
        </Button>
      </div>

      {!isLocked && <ChangeRequestDialog field={changeField} profile={profile} onClose={() => setChangeField(null)} />}
    </form>
  );
}
