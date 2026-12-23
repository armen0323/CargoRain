"use client";

import { MailCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";
import { OtpForm } from "@/features/auth/components/otp-form";
import { useResendOtp, useVerifyAccount } from "@/features/auth/hooks/useVerifyAccount";
import { getApiErrorMessage, getServerErrorMessage } from "@/helpers/utils/api-error";
import { useAuthStore } from "@/store/auth.store";

// Mobile: app/(auth)/email-verification.tsx. After sign-up: the code confirms the
// business email and starts the session; GuestGuard then opens the Board.
export default function EmailVerificationPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const email = useSearchParams().get("email") ?? "";
  const { mutate: verify, isPending: isVerifying } = useVerifyAccount();
  const { mutate: resend, isPending: isResending } = useResendOtp();
  const setTokens = useAuthStore((s) => s.setTokens);
  const setIsAuthenticated = useAuthStore((s) => s.setIsAuthenticated);

  const showError = (error: ApiError) => toast.show({ variant: "danger", label: t("common.error"), description: getApiErrorMessage(error, t) });

  return (
    <OtpForm
      title={t("auth.verifyYourEmail")}
      description={t("auth.verifyEmailSubTitle", { email })}
      icon={MailCheck}
      isVerifying={isVerifying}
      isResending={isResending}
      onVerify={(otp, showServerError) =>
        verify(
          { email, otp },
          {
            onSuccess: async (data) => {
              await setTokens(data.accessToken, data.refreshToken);
              setIsAuthenticated(true);
              toast.show({ variant: "success", label: t("auth.accountVerified"), description: t("auth.accountVerifiedDescription") });
            },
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
