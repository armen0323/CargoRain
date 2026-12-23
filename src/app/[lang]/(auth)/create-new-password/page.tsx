"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, useToast } from "@/components/ui";
import { AuthPage } from "@/features/auth/components/auth-page";
import { PasswordField } from "@/features/auth/components/password-field";
import { PasswordRules } from "@/features/auth/components/password-rules";
import { useResetPassword } from "@/features/auth/hooks/useForgotPassword";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { createPasswordSchema, type CreatePasswordInput } from "@/schema/auth.schema";
import { useRouter } from "@/i18next/navigation";

// Mobile: app/(auth)/create-new-password.tsx. Password reset, step 3.
export default function CreateNewPasswordPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const resetToken = useSearchParams().get("resetToken") ?? "";
  const { mutate: resetPassword, isPending } = useResetPassword();
  const { control, handleSubmit } = useForm<CreatePasswordInput>({
    resolver: zodResolver(createPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  const onSubmit = handleSubmit((values) =>
    resetPassword(
      { resetToken, ...values },
      {
        onSuccess: () => {
          toast.show({ variant: "success", label: t("auth.passwordResetSuccess"), description: t("auth.passwordResetSuccessDescription") });
          router.replace("/login");
        },
        onError: (error) => {
          // 401 = the reset token expired; the user has to request a new code
          if (error.status === 401) {
            toast.show({ variant: "danger", label: t("auth.resetLinkExpired"), description: t("auth.resetLinkExpiredDescription") });
            router.replace("/forgot-password");
            return;
          }
          toast.show({ variant: "danger", label: t("common.error"), description: getApiErrorMessage(error, t) });
        },
      },
    ),
  );

  return (
    <AuthPage title={t("auth.changePassword")} description={t("auth.changePasswordSubTitle")} icon={LockKeyhole}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <PasswordField control={control} name="password" label={t("auth.newPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" autoFocus />
        <PasswordRules password={password} />
        <PasswordField control={control} name="confirmPassword" label={t("auth.confirmPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" />
        <Button type="submit" size="lg" fullWidth isLoading={isPending} className="mt-1">
          {t("common.save")}
        </Button>
      </form>
    </AuthPage>
  );
}
