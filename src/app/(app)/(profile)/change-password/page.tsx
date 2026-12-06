"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { Button, Card, useToast } from "@/components/ui";
import { PasswordField } from "@/features/auth/components/password-field";
import { PasswordRules } from "@/features/auth/components/password-rules";
import { useChangePassword } from "@/features/auth/hooks/useChangePassword";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { createNewPasswordSchema, type CreateNewPasswordInput } from "@/schema/auth.schema";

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
    <PageContainer className="items-center">
      <div className="flex w-full max-w-xl flex-col gap-6">
        <PageHeader title={t("auth.changePassword")} description={t("auth.changePasswordSubTitle")} back={{ href: "/account", label: t("tabs.account") }} />
        <Card>
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <PasswordField
              control={control}
              name="currentPassword"
              label={t("auth.oldPassword")}
              placeholder={t("auth.enterYourOldPassword")}
              autoComplete="current-password"
              autoFocus
            />
            <PasswordField control={control} name="newPassword" label={t("auth.newPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" />
            <PasswordRules password={newPassword} />
            <PasswordField control={control} name="confirmPassword" label={t("auth.confirmPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" />
            <Button type="submit" isLoading={isPending} className="self-end">
              {t("auth.changePassword")}
            </Button>
          </form>
        </Card>
      </div>
    </PageContainer>
  );
}
