"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, InputGroup, PasswordInput, TextField, useToast } from "@/components/ui";
import { AuthPage, authLinkClass } from "@/features/auth/components/auth-page";
import useLogin, { getLoginErrorMessage, isPasswordChangeRequired } from "@/features/auth/hooks/useLogin";
import { loginSchema, type LoginInput } from "@/schema/auth.schema";

// Mobile: app/(auth)/login.tsx. On success GuestGuard moves on to `?next=` or the Board.
export default function LoginPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const { mutate: login, isPending } = useLogin();
  const { control, handleSubmit } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit((values) =>
    login(values, {
      onSuccess: (data) => {
        // Invited admins/dispatchers sign in with the temporary password first and
        // must choose their own before they get a session (useLogin stored nothing)
        if (isPasswordChangeRequired(data)) router.push(`/activate-account?invitationToken=${encodeURIComponent(data.invitationToken)}`);
      },
      onError: (error) => toast.show({ variant: "danger", label: t("auth.loginFailed"), description: getLoginErrorMessage(error, t) }),
    }),
  );

  return (
    <AuthPage
      title={t("auth.login")}
      description={t("auth.loginSubTitle")}
      footer={
        <>
          {t("auth.dontHaveAnAccount")}{" "}
          <Link href="/signup" className={authLinkClass}>
            {t("auth.signUp")}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField label={t("auth.email")} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) => <InputGroup {...p} {...field} start={<Mail size={18} aria-hidden />} type="email" autoComplete="email" placeholder={t("auth.enterYourEmail")} autoFocus />}
            </TextField>
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField label={t("auth.password")} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) => <PasswordInput {...p} {...field} autoComplete="current-password" placeholder={t("auth.enterYourPassword")} />}
            </TextField>
          )}
        />
        <Link href="/forgot-password" className="-mt-2 self-end text-sm font-medium text-muted hover:text-foreground hover:underline">
          {t("auth.forgotPassword")}
        </Link>
        <Button type="submit" size="lg" fullWidth isLoading={isPending}>
          {t("auth.login")}
        </Button>
      </form>
    </AuthPage>
  );
}
