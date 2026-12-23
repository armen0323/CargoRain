"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, useToast } from "@/components/ui";
import { AuthPage } from "@/features/auth/components/auth-page";
import { PasswordField } from "@/features/auth/components/password-field";
import { PasswordRules } from "@/features/auth/components/password-rules";
import { useAcceptInvitation } from "@/features/team/hooks/useTeam";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { setInitialPasswordSchema, type SetInitialPasswordInput } from "@/schema/auth.schema";
import { useRouter } from "@/i18next/navigation";

// Mobile: app/(auth)/activate-account.tsx. Right after an invited admin/dispatcher
// signs in with the temporary password: they get no session until they set their
// own here. The invitation token from login is valid 15 minutes and works once.
export default function ActivateAccountPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const invitationToken = useSearchParams().get("invitationToken");
  const { mutate: acceptInvitation, isPending } = useAcceptInvitation();
  const { control, handleSubmit } = useForm<SetInitialPasswordInput>({
    resolver: zodResolver(setInitialPasswordSchema),
    mode: "onTouched",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";

  // Opened without a token (e.g. a stale link): start from sign-in
  useEffect(() => {
    if (!invitationToken) router.replace("/login");
  }, [invitationToken, router]);

  const onSubmit = handleSubmit((values) => {
    if (!invitationToken) return;
    acceptInvitation(
      { invitationToken, password: values.newPassword, confirmPassword: values.confirmPassword },
      {
        // The session starts here; GuestGuard then opens the Board
        onSuccess: () => toast.show({ variant: "success", label: t("auth.accountActivated"), description: t("auth.accountActivatedDesc") }),
        onError: (error) => {
          // Token expired, already used, or the invitation was resent: signing in
          // again with the temporary password issues a new one
          if (error.status === 401) {
            toast.show({ variant: "danger", label: t("auth.invitationSessionExpired"), description: t("auth.invitationSessionExpiredDesc") });
            router.replace("/login");
            return;
          }
          toast.show({ variant: "danger", label: t("auth.activationFailed"), description: getApiErrorMessage(error, t) });
        },
      },
    );
  });

  if (!invitationToken) return null;

  return (
    <AuthPage title={t("auth.activateTitle")} description={t("auth.activateSubtitle")}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <PasswordField control={control} name="newPassword" label={t("auth.newPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" autoFocus />
        <PasswordRules password={newPassword} />
        <PasswordField control={control} name="confirmPassword" label={t("auth.confirmPassword")} placeholder={t("auth.enterYourNewPassword")} autoComplete="new-password" />
        <p className="text-sm text-muted">{t("auth.activateTempNote")}</p>
        <Button type="submit" size="lg" fullWidth isLoading={isPending}>
          {t("auth.setPasswordAndContinue")}
        </Button>
      </form>
    </AuthPage>
  );
}
