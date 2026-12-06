"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Headphones, Lock, Mail, Send, Shield } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ButtonLink, Card, DIAL_CODES, type DialCodeOption, FormGrid, Input, InputGroup, PhoneInput, RadioGroup, TextField, useToast } from "@/components/ui";
import { useInviteMember } from "@/features/team/hooks/useTeam";
import { INVITABLE_ROLES } from "@/features/team/permissions";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { inviteMemberSchema, type InviteMemberInput, type InviteMemberValues } from "@/schema/team.schema";

const ROLE_ICONS = { dispatcher: Headphones, admin: Shield } as const satisfies Record<MemberRole, unknown>;
const DEFAULTS: InviteMemberInput = { role: "dispatcher", fullName: "", email: "", phone: "" };

function InviteSent({ member, onInviteAnother }: { member: TeamMember; onInviteAnother: () => void }) {
  const { t } = useTranslation();
  return (
    <Card className="flex flex-col items-center gap-5 px-6 py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
        <Send size={28} aria-hidden />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-foreground">{t("account.team.invitationSent")}</h2>
        <p className="text-base text-muted">{t("account.team.invitationSentDesc", { name: member.fullName, email: member.email })}</p>
      </div>
      <p className="flex gap-3 rounded-2xl bg-surface-secondary p-4 text-left text-sm text-muted">
        <Clock size={18} className="mt-0.5 shrink-0" aria-hidden />
        {t("account.team.invitationExpiryNote")}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="secondary" onClick={onInviteAnother}>
          {t("account.team.inviteAnother")}
        </Button>
        <ButtonLink href="/team">{t("common.done")}</ButtonLink>
      </div>
    </Card>
  );
}

// Mobile: app/(profile)/team/invite.tsx. Role, name, email and phone; the
// server emails a temporary password. Ends on a "sent" confirmation.
export default function InviteMemberPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { mutate: invite, isPending } = useInviteMember();
  const [dialCode, setDialCode] = useState<DialCodeOption>(DIAL_CODES[0]);
  const [invited, setInvited] = useState<TeamMember | null>(null);
  const { control, handleSubmit, reset } = useForm<InviteMemberInput, unknown, InviteMemberValues>({
    resolver: zodResolver(inviteMemberSchema),
    mode: "onTouched",
    defaultValues: DEFAULTS,
  });

  const onSubmit = handleSubmit((values) =>
    invite(
      { role: values.role, fullName: values.fullName, email: values.email, phoneNumber: `${dialCode.code}${values.phone}` },
      {
        onSuccess: setInvited,
        onError: (error) => toast.show({ variant: "danger", label: t("account.team.inviteFailed"), description: getApiErrorMessage(error, t) }),
      },
    ),
  );

  const fieldError = (message?: string) => message && t(message);

  return (
    <PageContainer className="items-center">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <PageHeader title={t("account.team.inviteTitle")} description={t("account.team.inviteSubtitle")} back={{ href: "/team", label: t("account.team.title") }} />
        {invited ? (
          <InviteSent
            member={invited}
            onInviteAnother={() => {
              reset(DEFAULTS);
              setInvited(null);
            }}
          />
        ) : (
          <Card>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
              {INVITABLE_ROLES.length > 1 && (
                <Controller
                  control={control}
                  name="role"
                  render={({ field }) => (
                    <fieldset className="flex flex-col gap-2">
                      <legend className="mb-2 text-xs font-medium text-foreground">{t("account.team.role")}</legend>
                      <RadioGroup<MemberRole>
                        value={field.value}
                        onChange={field.onChange}
                        options={INVITABLE_ROLES.map((role) => {
                          const Icon = ROLE_ICONS[role];
                          return { value: role, label: t(`account.team.roles.${role}`), description: t(`account.team.roleDescriptions.${role}`), icon: <Icon size={20} /> };
                        })}
                      />
                    </fieldset>
                  )}
                />
              )}
              <FormGrid>
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field, fieldState }) => (
                    <TextField
                      label={t("account.team.fullName")}
                      isRequired
                      description={t("account.team.fullNameHint")}
                      error={fieldError(fieldState.error?.message)}
                      className="col-span-full"
                    >
                      {(p) => <Input {...p} {...field} autoComplete="name" placeholder={t("account.team.enterFullName")} autoFocus />}
                    </TextField>
                  )}
                />
                <Controller
                  control={control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <TextField label={t("auth.email")} isRequired error={fieldError(fieldState.error?.message)}>
                      {(p) => <InputGroup {...p} {...field} start={<Mail size={18} aria-hidden />} type="email" autoComplete="email" placeholder={t("auth.enterYourEmail")} />}
                    </TextField>
                  )}
                />
                <Controller
                  control={control}
                  name="phone"
                  render={({ field, fieldState }) => (
                    <TextField label={t("account.team.phone")} isRequired error={fieldError(fieldState.error?.message)}>
                      {(p) => (
                        <PhoneInput
                          {...p}
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={t("account.team.enterPhone")}
                          dialCode={dialCode}
                          dialCodeLabel={t("web.countryCode")}
                          onDialCodeChange={setDialCode}
                        />
                      )}
                    </TextField>
                  )}
                />
              </FormGrid>
              <p className="flex gap-3 rounded-2xl bg-surface-secondary p-4 text-sm text-muted">
                <Lock size={18} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
                {t("account.team.passwordPrivacyNote")}
              </p>
              <Button type="submit" isLoading={isPending} className="self-end">
                {t("account.team.sendInvitation")}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
