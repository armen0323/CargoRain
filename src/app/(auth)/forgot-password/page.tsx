"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, InputGroup, TextField, useToast } from "@/components/ui";
import { AuthPage, authLinkClass } from "@/features/auth/components/auth-page";
import { useForgotPassword } from "@/features/auth/hooks/useForgotPassword";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/schema/auth.schema";

// Mobile: app/(auth)/forgot-password.tsx. Password reset, step 1: send a code.
export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const { mutate: sendCode, isPending } = useForgotPassword();
  const { control, handleSubmit, setError } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = handleSubmit(({ email }) =>
    sendCode(
      { email },
      {
        onSuccess: () => router.push(`/verify-otp?email=${encodeURIComponent(email)}`),
        onError: (error) => {
          // The API answers 400 "Email not registered" for unknown emails
          if (error.status === 400) return setError("email", { message: "auth.emailNotRegistered" }, { shouldFocus: true });
          toast.show({ variant: "danger", label: t("common.error"), description: getApiErrorMessage(error, t) });
        },
      },
    ),
  );

  return (
    <AuthPage
      title={t("auth.forgotPassword")}
      description={t("auth.forgotPasswordSubTitle")}
      icon={LockKeyhole}
      footer={
        <Link href="/login" className={authLinkClass}>
          {t("auth.login")}
        </Link>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField label={t("auth.email")} isRequired error={fieldState.error && t(fieldState.error.message ?? "")}>
              {(p) => <InputGroup {...p} {...field} start={<Mail size={18} aria-hidden />} type="email" autoComplete="email" placeholder={t("auth.enterYourEmail")} autoFocus />}
            </TextField>
          )}
        />
        <Button type="submit" size="lg" fullWidth isLoading={isPending}>
          {t("auth.sendCode")}
        </Button>
      </form>
    </AuthPage>
  );
}
