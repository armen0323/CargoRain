"use client";

import { KeyRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";
import { OtpForm } from "@/features/auth/components/otp-form";
import { useForgotPassword, useVerifyForgotOtp } from "@/features/auth/hooks/useForgotPassword";
import { getApiErrorMessage, getServerErrorMessage } from "@/helpers/utils/api-error";
import { useRouter } from "@/i18next/navigation";

// Mobile: app/(auth)/verify-otp.tsx. Password reset, step 2: the code from the email.
export default function VerifyOtpPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const { mutate: verify, isPending: isVerifying } = useVerifyForgotOtp();
  const { mutate: resend, isPending: isResending } = useForgotPassword();

  const showError = (error: ApiError) => toast.show({ variant: "danger", label: t("common.error"), description: getApiErrorMessage(error, t) });

  return (
    <OtpForm
      title={t("auth.verification")}
      description={t("auth.verifyEmailSubTitle", { email })}
      icon={KeyRound}
      isVerifying={isVerifying}
      isResending={isResending}
      onVerify={(otp, showServerError) =>
        verify(
          { email, otp },
          {
            onSuccess: ({ resetToken }) => router.push(`/create-new-password?resetToken=${encodeURIComponent(resetToken)}`),
            onError: (error) => {
              const message = getServerErrorMessage(error);
              if (message) return showServerError(message);
              showError(error);
            },
          },
        )
      }
      onResend={(restartCountdown) =>
        resend(
          { email },
          {
            onSuccess: () => {
              restartCountdown();
              toast.show({ variant: "success", label: t("auth.codeSent") });
            },
            onError: showError,
          },
        )
      }
    />
  );
}
