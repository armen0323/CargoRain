"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, LockKeyhole, LogOut, ShieldCheck, Users } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, ButtonLink, Card, CardIconHeader, CoverBand, IconBadge, useToast } from "@/components/ui";
import { PasswordField } from "@/features/auth/components/password-field";
import { PasswordStrength } from "@/features/auth/components/password-rules";
import { useChangePassword } from "@/features/auth/hooks/useChangePassword";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { createNewPasswordSchema, type CreateNewPasswordInput } from "@/schema/auth.schema";
import { useRouter } from "@/i18next/navigation";

// What to know before changing it, beside the form
const TIPS = [
  { key: "devices", icon: LogOut, tone: "blue" },
  { key: "unique", icon: KeyRound, tone: "amber" },
  { key: "team", icon: Users, tone: "violet" },
] as const;

// Mobile: app/(auth)/change-password.tsx. One step: the current password
// proves ownership; the server signs out other devices.
export default function ChangePasswordPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { toast } = useToast();
  const { mutate: changePassword, isPending } = useChangePassword();
  const { control, handleSubmit, setError } = useForm<CreateNewPasswordInput>({
    resolver: zodResolver(createNewPasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const newPassword = useWatch({ control, name: "newPassword" });

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) =>
    changePassword(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast.show({ variant: "success", label: t("auth.passwordResetSuccess"), description: t("auth.passwordChangedDescription") });
          router.push("/account");
        },
        onError: (error) => {
          // 400 with a single message = wrong current password; a list = validation errors
          if (error.status === 400 && typeof error.error === "string") {
            setError("currentPassword", { message: "auth.currentPasswordIncorrect" }, { shouldFocus: true });
            return;
          }
          toast.show({ variant: "danger", label: t("common.error"), description: getApiErrorMessage(error, t) });
        },
      },
    ),
  );

  return (
    <PageContainer>
      <PageHeader title={t("auth.changePassword")} description={t("auth.security.subtitle")} back={{ href: "/account", label: t("tabs.account") }} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card padding="lg" className="min-w-0 border border-border/60 max-sm:p-4">
          <form onSubmit={onSubmit} noValidate className="flex h-full flex-col gap-5">
            <CardIconHeader icon={LockKeyhole} tone="blue" title={t("auth.security.formTitle")} hint={t("auth.security.formHint")} />
            <PasswordField
              control={control}
              name="currentPassword"
              label={t("auth.oldPassword")}
              placeholder={t("auth.enterYourOldPassword")}
              autoComplete="current-password"
              variant="soft"
              autoFocus
            />
            <PasswordField
              control={control}
              name="newPassword"
              label={t("auth.newPassword")}
              placeholder={t("auth.enterYourNewPassword")}
              autoComplete="new-password"
              variant="soft"
            />
            <PasswordStrength password={newPassword} />
            <PasswordField
              control={control}
              name="confirmPassword"
              label={t("auth.confirmPassword")}
              placeholder={t("auth.enterYourNewPassword")}
              autoComplete="new-password"
              variant="soft"
            />
            <div className="mt-auto flex justify-end gap-2.5 max-sm:flex-col-reverse">
              <ButtonLink href="/account" variant="ghost">
                {t("common.cancel")}
              </ButtonLink>
              <Button type="submit" isLoading={isPending}>
                {t("auth.changePassword")}
              </Button>
            </div>
          </form>
        </Card>

        <Card padding="none" className="flex min-w-0 flex-col overflow-hidden border border-border/60">
          <CoverBand motif="shield" />
          <div className="relative -mt-11 flex flex-1 flex-col gap-4 px-5 pb-5 max-sm:px-4">
            <span className="w-fit rounded-4xl bg-surface p-1.5">
              <IconBadge icon={ShieldCheck} tone="gradient" size="xl" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-foreground">{t("auth.security.title")}</h2>
              <p className="text-sm text-muted">{t("auth.security.desc")}</p>
            </div>
            <ul className="flex flex-1 flex-col divide-y divide-border">
              {TIPS.map(({ key, icon, tone }) => (
                <li key={key} className="flex flex-1 items-center gap-3 py-3.5">
                  <IconBadge icon={icon} tone={tone} size="lg" />
                  <div className="flex min-w-0 flex-col">
                    <p className="text-base font-semibold text-foreground">{t(`auth.security.tips.${key}.title`)}</p>
                    <p className="text-sm text-muted">{t(`auth.security.tips.${key}.desc`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}
