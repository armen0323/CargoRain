"use client";

import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, FieldError, OtpInput } from "@/components/ui";
import { OTP_LENGTH } from "@/consts";
import { AuthPage } from "./auth-page";

const RESEND_SECONDS = 60;

interface OtpFormProps {
  title: string;
  description: string;
  icon: LucideIcon;
  isVerifying: boolean;
  isResending: boolean;
  // Call `showError` with the server's message when it rejects the code
  onVerify: (otp: string, showError: (message: string) => void) => void;
  // Call `restartCountdown` once a new code was sent
  onResend: (restartCountdown: () => void) => void;
}

// Shared OTP step: code input, submit, resend with a cooldown
// (mobile: features/auth/components/otp-form.tsx). No client-side validation:
// the only error shown is the one the server returns.
export function OtpForm({ title, description, icon, isVerifying, isResending, onVerify, onResend }: OtpFormProps) {
  const { t } = useTranslation();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string>();
  // Bumped on every resend, which restarts the countdown
  const [round, setRound] = useState(0);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);

  useEffect(() => {
    const timer = setInterval(() => setCountdown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [round]);

  const verify = (code = otp) => {
    if (isVerifying || code.length !== OTP_LENGTH) return;
    setError(undefined);
    onVerify(code, setError);
  };

  const resend = () => {
    if (countdown > 0 || isResending) return;
    onResend(() => {
      // A new code invalidates whatever was typed
      setOtp("");
      setError(undefined);
      setCountdown(RESEND_SECONDS);
      setRound((r) => r + 1);
    });
  };

  return (
    <AuthPage title={title} description={description} icon={icon}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          verify();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col items-center gap-2">
          <OtpInput
            value={otp}
            onChange={(value) => {
              setOtp(value);
              setError(undefined);
            }}
            onComplete={verify}
            length={OTP_LENGTH}
            isInvalid={!!error}
            aria-label={t("auth.verification")}
            aria-describedby={error ? "otp-error" : undefined}
            autoFocus
          />
          {error && <FieldError id="otp-error">{error}</FieldError>}
        </div>
        <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted">
          {t("auth.didntReceiveaCode")}
          {countdown > 0 ? (
            <span className="font-semibold tabular-nums" aria-live="off">
              {t("auth.resendIn")} {countdown} {t("common.s")}
            </span>
          ) : (
            <Button variant="ghost" size="xs" onClick={resend} isLoading={isResending}>
              {t("auth.resendCode")}
            </Button>
          )}
        </p>
        <Button type="submit" size="lg" fullWidth isLoading={isVerifying} disabled={otp.length !== OTP_LENGTH}>
          {t("auth.verify")}
        </Button>
      </form>
    </AuthPage>
  );
}
